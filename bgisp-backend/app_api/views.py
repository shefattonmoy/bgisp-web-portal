import json, logging
from django.http import HttpResponse, FileResponse, JsonResponse
from django.db.models import Q
from django.shortcuts import render, redirect, get_object_or_404
import re
import zipfile
import io
from io import BytesIO
from django.utils import timezone
from rest_framework.response import Response

from django.contrib.auth import (
    authenticate,
    logout,
    login as auth_login,
    get_user_model,
)
from django.contrib.auth.models import User
from django.contrib.auth.hashers import make_password
from django.contrib.auth.tokens import PasswordResetTokenGenerator
from django.utils.encoding import force_bytes, force_str
from django.utils.http import (
    urlsafe_base64_encode,
    urlsafe_base64_decode,
    base36_to_int,
    int_to_base36,
)
from django.db import transaction
from django.core.mail import send_mail
from django.conf import settings
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST
from django.core.cache import cache
from django.utils.crypto import constant_time_compare, salted_hmac

from rest_framework.views import APIView
from rest_framework.decorators import (
    api_view,
    permission_classes,
    authentication_classes,
)
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework_simplejwt.token_blacklist.models import (
    BlacklistedToken,
    OutstandingToken,
)
from rest_framework import status
from datetime import datetime, timedelta
from django.forms.models import model_to_dict

from app_model.models import *

# Create your views here.

logger = logging.getLogger(__name__)
UserModel = get_user_model()


@api_view(["GET"])
@permission_classes([AllowAny])
def welcomePage(request):
    return HttpResponse("<h2>Congratulations, Django App Successfully run!</h2>")
    # return Response({"message": "Hello, this is from Django!"})


# JWT Based Login Class based Function
@api_view(["GET"])
@permission_classes([AllowAny])
def test_api(request):
    return Response({"message": "Hello, this is from Django!"})


class MyTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)

        # Add custom claims to the access token
        token["username"] = user.username
        token["user_role"] = getattr(user.details, "user_role", "pending")
        token["email"] = user.email

        return token


class MyTokenObtainPairView(TokenObtainPairView):
    serializer_class = MyTokenObtainPairSerializer
# Login
@api_view(["POST"])
@permission_classes([AllowAny])
def login_view(request):
    username = request.data.get("username")
    password = request.data.get("password")

    user = authenticate(username=username, password=password)

    if user is not None:
        refresh = RefreshToken.for_user(user)
        refresh["username"] = user.username
        return Response(
            {
                "access": str(refresh.access_token),
                "refresh": str(refresh),
                "username": user.username,
            },
            status=status.HTTP_200_OK,
        )
    else:
        return Response(
            {"detail": "Invalid credentials"}, status=status.HTTP_401_UNAUTHORIZED
        )


# Register
@api_view(["POST"])
@permission_classes([AllowAny])
def register_view(request):
    username = request.data.get("username")
    email = request.data.get("email")
    password = request.data.get("password")
    user_role = request.data.get("user_role", "MOD")
    mobile_no = request.data.get("mobile_no")
    focal_person_id = request.data.get("focal_person_id")
    organization_id = request.data.get("organization_id")

    # Validation checks
    if not all([username, email, password, mobile_no]):
        return Response(
            {"detail": "All fields are required: username, email, password, mobile_no"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if User.objects.filter(username=username).exists():
        return Response(
            {"detail": "Username already taken."}, status=status.HTTP_400_BAD_REQUEST
        )

    if User.objects.filter(email=email).exists():
        return Response(
            {"detail": "Email already used."}, status=status.HTTP_400_BAD_REQUEST
        )

    # Validate focal person if provided
    focal_person = None
    if focal_person_id:
        try:
            focal_person = FocalPersons.objects.get(id=focal_person_id)
        except FocalPersons.DoesNotExist:
            return Response(
                {"detail": "Focal Person not found."},
                status=status.HTTP_400_BAD_REQUEST,
            )

    # Validate organization if provided
    organization = None
    if organization_id:
        try:
            organization = MemberOrganizations.objects.get(id=organization_id)
        except MemberOrganizations.DoesNotExist:
            return Response(
                {"detail": "Organization not found."},
                status=status.HTTP_400_BAD_REQUEST,
            )

    try:
        user = User.objects.create(
            username=username, email=email, password=make_password(password)
        )

        UserDetails.objects.create(
            user=user,
            user_name=username,
            user_role=user_role,
            user_category="External",
            mobile_no=mobile_no,
            focal_person=focal_person,
            organization=organization,
            user_status="active",
        )

        return Response(
            {"detail": "User registered successfully."}, status=status.HTTP_201_CREATED
        )

    except Exception as e:
        return Response(
            {"detail": f"Registration failed: {str(e)}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get("username")
        email = request.data.get("email")
        password = request.data.get("password")

        if User.objects.filter(username=username).exists():
            return Response(
                {"detail": "Username already taken."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if User.objects.filter(email=email).exists():
            return Response(
                {"detail": "Email already used."}, status=status.HTTP_400_BAD_REQUEST
            )

        try:
            user = User.objects.create(
                username=username, email=email, password=make_password(password)
            )

            # Create linked UserDetails
            UserDetails.objects.create(user=user, user_name=username)

            return Response(
                {"detail": "User registered successfully."},
                status=status.HTTP_201_CREATED,
            )

        except Exception as e:
            return Response(
                {"detail": f"Registration failed: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def logout_view(request):
    try:
        refresh_token = request.data.get("refresh")
        if not refresh_token:
            return Response({"detail": "Refresh token is required"}, status=400)

        # Check if token is already blacklisted
        try:
            token = RefreshToken(refresh_token)
            # Check if token is already blacklisted before trying to blacklist again
            if hasattr(token, "blacklist"):
                token.blacklist()
            return Response({"detail": "Successfully logged out"}, status=200)
        except TokenError as e:
            # If token is already blacklisted, consider it a successful logout
            if "blacklisted" in str(e).lower():
                return Response({"detail": "Already logged out"}, status=200)
            raise

    except Exception as e:
        return Response({"detail": str(e)}, status=400)


class CustomPasswordResetTokenGenerator(PasswordResetTokenGenerator):
    def _make_hash_value(self, user, timestamp):
        """
        Create a hash value that includes user-specific data.
        """
        # Truncate microseconds to make tokens consistent
        login_timestamp = (
            ""
            if user.last_login is None
            else user.last_login.replace(microsecond=0, tzinfo=None)
        )

        return (
            str(user.pk)
            + user.password
            + str(login_timestamp)
            + str(timestamp)
            + str(user.is_active)
        )

    def _make_hash(self, user, timestamp):
        """
        Generate the hash part of the token.
        """
        # Generate the hash value
        hash_string = self._make_hash_value(user, timestamp)

        # Create salted HMAC hash
        hash_value = salted_hmac(
            self.key_salt,
            hash_string,
            secret=self.secret,
            algorithm="sha256",
        ).hexdigest()[
            ::2
        ]  # Shorten to 20 characters

        return hash_value

    def _make_token_with_timestamp(self, user, timestamp):
        """
        Generate the actual token with timestamp.
        """
        # Convert timestamp to base36
        ts_b36 = int_to_base36(timestamp)

        # Generate hash
        hash_value = self._make_hash(user, timestamp)

        return f"{ts_b36}-{hash_value}"

    def make_token(self, user):
        """
        Generate a token that can be used once to do a password reset
        for the given user.
        """
        timestamp = int(datetime.now().timestamp())
        return self._make_token_with_timestamp(user, timestamp)

    def check_token(self, user, token):
        """
        Check that the password reset token is valid and not expired.
        Implements 30-minute expiration.
        """
        if not (user and token):
            return False

        try:
            # Split token into timestamp and hash
            if "-" not in token:
                return False

            ts_b36, hash_value = token.split("-", 1)

            # Convert base36 timestamp to integer
            timestamp = base36_to_int(ts_b36)
        except (ValueError, TypeError, AttributeError):
            logger.error(f"Invalid token format: {token}")
            return False

        # Check if token is expired (30 minutes = 1800 seconds)
        current_time = int(datetime.now().timestamp())
        if (current_time - timestamp) > 1800:  # 30 minutes
            logger.warning(
                f"Token expired. Current: {current_time}, Token: {timestamp}, Diff: {current_time - timestamp}"
            )
            return False

        # Recreate token and compare
        expected_token = self._make_token_with_timestamp(user, timestamp)

        # Use constant_time_compare to prevent timing attacks
        if not constant_time_compare(expected_token, token):
            logger.warning("Token validation failed - hash mismatch")
            return False

        return True


password_reset_token_generator = CustomPasswordResetTokenGenerator()


@api_view(["POST"])
@permission_classes([AllowAny])
def password_reset_request(request):
    """
    Handle password reset requests.
    """
    try:
        # Ensure we're getting JSON data
        if not request.data:
            return Response(
                {
                    "detail": "No data provided.",
                    "error_code": "NO_DATA",
                },
                status=status.HTTP_400_BAD_REQUEST,
                content_type="application/json",
            )

        email = request.data.get("email", "").strip()
        username = request.data.get("username", "").strip()

        # Validate input
        if not email or not username:
            return Response(
                {
                    "detail": "Both email and username are required.",
                    "error_code": "MISSING_FIELDS",
                },
                status=status.HTTP_400_BAD_REQUEST,
                content_type="application/json",
            )

        try:
            # Check if user exists with both username and email
            user = UserModel.objects.get(username=username, email=email)
        except UserModel.DoesNotExist:
            # Return generic message for security (don't reveal if user exists)
            logger.warning(
                f"Password reset attempt for non-existent user: username={username}, email={email}"
            )
            # Still return 200 OK to prevent user enumeration
            return Response(
                {
                    "detail": "If your username and email are correct, you will receive a password reset link.",
                    "error_code": "RESET_EMAIL_SENT",
                },
                status=status.HTTP_200_OK,
                content_type="application/json",
            )

        # Check if user is active
        if not user.is_active:
            logger.warning(f"Password reset attempt for inactive user: {username}")
            return Response(
                {
                    "detail": "If your username and email are correct, you will receive a password reset link.",
                    "error_code": "RESET_EMAIL_SENT",
                },
                status=status.HTTP_200_OK,
                content_type="application/json",
            )

        # Generate reset token
        token = password_reset_token_generator.make_token(user)
        uid = urlsafe_base64_encode(force_bytes(str(user.pk)))

        # Create reset link
        reset_link = f"{settings.FRONTEND_URL}/new-password/{uid}/{token}"

        # Send email
        try:
            send_mail(
                subject="Password Reset Request",
                message=f"""
Hello {user.username},

You requested a password reset for your account.

Click the link below to reset your password:
{reset_link}

This link will expire in 30 minutes.

If you didn't request this, please ignore this email.

Best regards,
Your Application Team
                """,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[user.email],
                fail_silently=False,
            )

            logger.info(f"Password reset email sent to {user.email}")

        except Exception as e:
            logger.error(f"Failed to send email to {user.email}: {str(e)}")
            # Don't reveal email failure to user for security

        return Response(
            {
                "detail": "If your username and email are correct, you will receive a password reset link.",
                "error_code": "RESET_EMAIL_SENT",
            },
            status=status.HTTP_200_OK,
            content_type="application/json",
        )

    except Exception as e:
        logger.error(f"Password reset request error: {str(e)}", exc_info=True)
        return Response(
            {
                "detail": "An error occurred. Please try again.",
                "error_code": "SERVER_ERROR",
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content_type="application/json",
        )


@api_view(["POST"])
@permission_classes([AllowAny])
def password_reset_confirm(request):
    """
    Handle password reset confirmation.
    """
    try:
        # Ensure we're getting JSON data
        if not request.data:
            return Response(
                {"detail": "No data provided."},
                status=status.HTTP_400_BAD_REQUEST,
                content_type="application/json",
            )

        uidb64 = request.data.get("uid", "").strip()
        token = request.data.get("token", "").strip()
        new_password = request.data.get("new_password", "").strip()
        confirm_password = request.data.get("confirm_password", "").strip()

        # Validate input
        if not all([uidb64, token, new_password, confirm_password]):
            return Response(
                {"detail": "All fields are required."},
                status=status.HTTP_400_BAD_REQUEST,
                content_type="application/json",
            )

        if new_password != confirm_password:
            return Response(
                {"detail": "Passwords do not match."},
                status=status.HTTP_400_BAD_REQUEST,
                content_type="application/json",
            )

        if len(new_password) < 8:
            return Response(
                {"detail": "Password must be at least 8 characters."},
                status=status.HTTP_400_BAD_REQUEST,
                content_type="application/json",
            )

        # Validate password complexity (optional)
        if new_password.isdigit() or new_password.isalpha():
            return Response(
                {"detail": "Password should contain both letters and numbers."},
                status=status.HTTP_400_BAD_REQUEST,
                content_type="application/json",
            )

        try:
            # Decode user ID
            uid = force_str(urlsafe_base64_decode(uidb64))
            user = UserModel.objects.get(pk=uid)
        except (TypeError, ValueError, OverflowError, UserModel.DoesNotExist) as e:
            logger.error(f"Invalid uidb64 or user not found: {uidb64}, error: {str(e)}")
            user = None

        if user is None:
            return Response(
                {"detail": "Invalid reset link."},
                status=status.HTTP_400_BAD_REQUEST,
                content_type="application/json",
            )

        if not user.is_active:
            return Response(
                {"detail": "Account is not active."},
                status=status.HTTP_400_BAD_REQUEST,
                content_type="application/json",
            )

        # Validate token
        if not password_reset_token_generator.check_token(user, token):
            logger.warning(f"Invalid token for user {user.username}")
            return Response(
                {
                    "detail": "Reset link has expired or is invalid. Please request a new password reset."
                },
                status=status.HTTP_400_BAD_REQUEST,
                content_type="application/json",
            )

        # Update password
        try:
            user.set_password(new_password)
            user.save()

            logger.info(f"Password reset successful for user {user.username}")

            return Response(
                {
                    "detail": "Password has been reset successfully. You can now login with your new password."
                },
                status=status.HTTP_200_OK,
                content_type="application/json",
            )

        except Exception as e:
            logger.error(
                f"Failed to set password for user {user.username}: {str(e)}",
                exc_info=True,
            )
            return Response(
                {"detail": "Failed to reset password. Please try again."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
                content_type="application/json",
            )

    except Exception as e:
        logger.error(f"Password reset confirm error: {str(e)}", exc_info=True)
        return Response(
            {"detail": "An error occurred. Please try again."},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content_type="application/json",
        )


# -------- Geocode Tabular Data -----------

# Helper function to split comma-separated parameters
def split_param(param_value):
    if not param_value:
        return []
    return [item.strip() for item in str(param_value).split(',') if item.strip()]


@api_view(["GET"])
@permission_classes([AllowAny])
def get_divisions(request):
    try:
        search = request.GET.get('search', '').strip()
        division_ids = split_param(request.GET.get('division_id', ''))

        divisions = Division.objects.all()

        # Search filter
        if search:
            divisions = divisions.filter(
                Q(DivisionName__icontains=search) |
                Q(DivisionNameBn__icontains=search) |
                Q(DivisionCode__icontains=search)
            )

        # Division filter
        if division_ids:
            divisions = divisions.filter(DivisionCode__in=division_ids)

        divisions = divisions.order_by('DivisionName')

        data = [
            {
                'division_id': div.DivisionId,
                'division_code': div.DivisionCode,
                'division_geo_code': div.DivisionGeoCode,
                'division_name_en': div.DivisionName,
                'division_name_bn': div.DivisionNameBn,
            }
            for div in divisions
        ]

        return JsonResponse(data, safe=False)

    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)
    

@api_view(["GET"])
@permission_classes([AllowAny])
def get_districts(request):
    try:
        division_geo_codes = split_param(request.GET.get('division_geo_code', ''))
        district_codes = split_param(request.GET.get('district_code', ''))
        search = request.GET.get('search', '').strip()
        
        districts = District.objects.all()
        
        # Division filter
        if division_geo_codes:
            districts = districts.filter(DivisionGeoCode__in=division_geo_codes)
        
        # District code filter
        if district_codes:
            districts = districts.filter(DistrictCode__in=district_codes)
        
        # Search filter
        if search:
            districts = districts.filter(
                Q(DistrictName__icontains=search) |
                Q(DistrictNameBn__icontains=search) |
                Q(DistrictCode__icontains=search)
            )
        
        districts = districts.order_by('DistrictName')
        
        data = [
            {
                'district_id': dist.DistrictId,
                'district_code': dist.DistrictCode,
                'district_geo_code': dist.DistrictGeoCode,
                'district_name_bn': dist.DistrictNameBn,
                'district_name_en': dist.DistrictName,
            }
            for dist in districts
        ]
        
        return JsonResponse(data, safe=False)
        
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@api_view(["GET"])
@permission_classes([AllowAny])
def get_citycorporations(request):
    try:
        district_geo_codes = split_param(request.GET.get('district_geo_code', ''))
        city_corp_ids = split_param(request.GET.get('city_id', ''))
        search = request.GET.get('search', '').strip()
        
        citys = CityCorporation.objects.all()
        
        if district_geo_codes:
            citys = citys.filter(DistrictGeoCode__in=district_geo_codes)
        
        if city_corp_ids:
            citys = citys.filter(CityCorporationId__in=city_corp_ids)
        
        if search:
            citys = citys.filter(
                Q(CityCorporationName__icontains=search) |
                Q(CityCorporationNameBn__icontains=search) |
                Q(CityCorporationCode__icontains=search)
            )
        
        citys = citys.order_by('CityCorporationName')
        
        data = [
            {
                'city_id': cc.CityCorporationId,
                'city_code': cc.CityCorporationCode,
                'city_geo_code': cc.CityCorporationGeoCode,
                'city_name_en': cc.CityCorporationName,
                'city_name_bn': cc.CityCorporationNameBn,
                'district_geo_code': cc.DistrictGeoCode,
            }
            for cc in citys
        ]
        
        return JsonResponse(data, safe=False)
        
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)
    

@api_view(["GET"])
@permission_classes([AllowAny])
def get_upazilas(request):
    district_geo_codes = split_param(request.GET.get('district_geo_code', ''))
    city_geo_codes = split_param(request.GET.get('city_geo_code', ''))
    search = request.GET.get('search', '').strip()

    upazilas = Upazila.objects.all()

    if city_geo_codes:
        upazilas = upazilas.filter(CityCorporationGeoCode__in=city_geo_codes)
    elif district_geo_codes:
        upazilas = upazilas.filter(DistrictGeoCode__in=district_geo_codes)

    if search:
        upazilas = upazilas.filter(
            Q(UpazilaName__icontains=search) |
            Q(UpazilaNameBn__icontains=search) |
            Q(UpazilaCode__icontains=search)
        )

    upazilas = upazilas.order_by('UpazilaName').values(
        "UpazilaId",
        "UpazilaCode",
        "UpazilaGeoCode",
        "UpazilaName",
        "UpazilaNameBn",
        "DistrictGeoCode",
    )[:50]

    data = [
        {
            'upazila_id': u["UpazilaId"],
            'upazila_code': u["UpazilaCode"],
            'upazila_geo_code': u["UpazilaGeoCode"],
            'upazila_name_en': u["UpazilaName"],
            'upazila_name_bn': u["UpazilaNameBn"],
            'district_id': u["DistrictGeoCode"],
        }
        for u in upazilas
    ]

    return JsonResponse(data, safe=False)

    

@api_view(["GET"])
@permission_classes([AllowAny])
def get_unions(request):
    try:
        upazila_geo_codes = split_param(request.GET.get('upazila_geo_code', ''))
        municipality_geo_codes = split_param(request.GET.get('municipality_geo_code', ''))
        union_ids = split_param(request.GET.get('union_id', ''))
        search = request.GET.get('search', '').strip()

        unions = Union.objects.all()

        if upazila_geo_codes:
            unions = unions.filter(UpazilaGeoCode__in=upazila_geo_codes)

        if municipality_geo_codes:
            unions = unions.filter(MunicipalityGeoCode__in=municipality_geo_codes)

        if search:
            unions = unions.filter(
                Q(UnionName__icontains=search) |
                Q(UnionNameBn__icontains=search) |
                Q(UnionId__icontains=search)
            )

        unions = unions.order_by('UnionName').distinct()

        data = [
            {
                'union_id': u.UnionId,
                'uni_geo_code': u.UnionGeoCode,
                'uni_code': u.UnionCode,
                'uni_name_en': u.UnionName,
                'uni_name_bn': u.UnionNameBn,
            }
            for u in unions
        ]

        return JsonResponse(data, safe=False)

    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@api_view(["GET"])
@permission_classes([AllowAny])
def get_municipalities(request):
    try:
        upazila_geo_codes = split_param(request.GET.get('upazila_geo_code', ''))
        municipality_ids = split_param(request.GET.get('municipality_id', ''))
        search = request.GET.get('search', '').strip()

        municipalities = Municipality.objects.all()

        if upazila_geo_codes:
            municipalities = municipalities.filter(UpazilaGeoCode__in=upazila_geo_codes)

        if municipality_ids:
            municipalities = municipalities.filter(MunicipalityId__in=municipality_ids)

        if search:
            municipalities = municipalities.filter(
                Q(MunicipalityName__icontains=search) |
                Q(MunicipalityNameBn__icontains=search) |
                Q(MunicipalityCode__icontains=search)
            )

        municipalities = municipalities.order_by('MunicipalityName')

        data = [
            {
                'municipality_id': mun.MunicipalityId,
                'municipality_code': mun.MunicipalityCode,
                'municipality_geo_code': mun.MunicipalityGeoCode,
                'municipality_name_en': mun.MunicipalityName,
                'municipality_name_bn': mun.MunicipalityNameBn,
                'upazila_id': mun.UpazilaId,
                'upazila_geo_code': mun.UpazilaGeoCode,
            }
            for mun in municipalities
        ]

        return JsonResponse(data, safe=False)

    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@api_view(["GET"])
@permission_classes([AllowAny])
def get_mauzas(request):
    try:
        union_geo_codes = split_param(request.GET.get('union_geo_code', ''))
        mauza_ids = split_param(request.GET.get('mauza_id', ''))
        search = request.GET.get('search', '').strip()

        mauzas = Mauza.objects.all()

        if union_geo_codes:
            mauzas = mauzas.filter(UnionGeoCode__in=union_geo_codes)

        if mauza_ids:
            mauzas = mauzas.filter(MauzaId__in=mauza_ids)

        if search:
            mauzas = mauzas.filter(
                Q(MauzaName__icontains=search) |
                Q(MauzaNameBn__icontains=search) |
                Q(MauzaId__icontains=search)
            )

        mauzas = mauzas.order_by('MauzaName')

        data = [
            {
                'muz_id': mauza.MauzaId,
                'muz_code': mauza.MauzaCode,
                'muz_geo_code': mauza.MauzaGeoCode,
                'muz_name_bn': mauza.MauzaNameBn,
                'muz_name_en': mauza.MauzaName,
            }
            for mauza in mauzas
        ]

        return JsonResponse(data, safe=False)

    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)
    
    
@api_view(["GET"])
@permission_classes([AllowAny])
def get_villages(request):
    try:
        mauza_geo_codes = split_param(request.GET.get('mauza_geo_code', ''))
        village_ids = split_param(request.GET.get('village_id', ''))
        search = request.GET.get('search', '').strip()

        villages = Village.objects.all()

        # Filter by mouza
        if mauza_geo_codes:
            villages = villages.filter(MauzaGeoCode__in=mauza_geo_codes)

        # Filter by village
        if village_ids:
            villages = villages.filter(VillageId__in=village_ids)

        # Search
        if search:
            villages = villages.filter(
                Q(VillageName__icontains=search) |
                Q(VillageNameBn__icontains=search) |
                Q(VillageId__icontains=search)
            )

        villages = villages.order_by('VillageName')

        data = [
            {
                'mauza_id': village.MauzaId,
                'vilg_id': village.VillageId,
                'vilg_code': village.VillageCode,
                'vilg_geo_code': village.VillageGeoCode,
                'vilg_name_bn': village.VillageNameBn,
                'vilg_name_en': village.VillageName,
            }
            for village in villages
        ]

        return JsonResponse(data, safe=False)

    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)
    
    

@api_view(["GET"])
@permission_classes([AllowAny])
def get_all_municipality_by_district(request):
    district_geo_codes = split_param(request.GET.get('district_geo_code', ''))
    
    # Add debug print
    print(f"district_geo_codes: {district_geo_codes}")
    
    if not district_geo_codes:
        return Response({
            'status': 'success',
            'data': [],
            'count': 0
        })
    
    # For single value, don't use tuple
    if len(district_geo_codes) == 1:
        municipalities = Municipality.objects.filter(
            IsActive=True,
            UpazilaGeoCode__startswith=district_geo_codes[0]
        )
    else:
        municipalities = Municipality.objects.filter(
            IsActive=True,
            UpazilaGeoCode__startswith=tuple(district_geo_codes)
        )
    
    data = list(municipalities.values(
        'MunicipalityId',
        'UpazilaId',
        'UpazilaGeoCode',
        'MunicipalityCode',
        'MunicipalityGeoCode',
        'MunicipalityNewGeoCode',
        'MunicipalityName',
        'MunicipalityNameBn',
        'MunicipalityNewName',
        'MunicipalityNewNameBn',
    ))
    
    return Response({
        'status': 'success',
        'data': data,
        'count': len(data)
    })


@api_view(["GET"])
@permission_classes([AllowAny])
def get_all_citycorporations(request):
    try:
        citys = CityCorporation.objects.all().order_by('CityCorporationName')

        data = [
            {
                'city_id': cc.CityCorporationId,
                'city_code': cc.CityCorporationCode,
                'city_geo_code': cc.CityCorporationGeoCode,
                'city_name': cc.CityCorporationName,
                'city_name_bn': cc.CityCorporationNameBn,
                'district_geo_code': cc.DistrictGeoCode,
            }
            for cc in citys
        ]

        return JsonResponse(data, safe=False)

    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


# --------- ++++++++ --------- +++++++++ ---------- +++++++++


@api_view(['POST'])
def add_division(request):
    data = request.data

    # 🔹 Required fields validation
    required_fields = [
        'DivisionCode',
        'DivisionGeoCode',
        'DivisionNewGeoCode',
        'DivisionName',
    ]

    missing_fields = [f for f in required_fields if not data.get(f)]
    if missing_fields:
        return Response(
            {
                "error": "Missing required fields",
                "fields": missing_fields
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    # 🔹 Optional: prevent duplicate geo codes
    if Division.objects.filter(
        DivisionGeoCode=data.get('DivisionGeoCode')
    ).exists():
        return Response(
            {"error": "DivisionGeoCode already exists"},
            status=status.HTTP_400_BAD_REQUEST
        )

    if Division.objects.filter(
        DivisionNewGeoCode=data.get('DivisionNewGeoCode')
    ).exists():
        return Response(
            {"error": "DivisionNewGeoCode already exists"},
            status=status.HTTP_400_BAD_REQUEST
        )

    division = Division.objects.create(
        DivisionCode=data.get('DivisionCode'),
        DivisionGeoCode=data.get('DivisionGeoCode'),
        DivisionNewGeoCode=data.get('DivisionNewGeoCode'),
        DivisionName=data.get('DivisionName'),
        DivisionNameBn=data.get('DivisionNameBn'),
        DivisionNameNew=data.get('DivisionNameNew'),
        DivisionNameNewBn=data.get('DivisionNameNewBn'),
        SortingOrder=data.get('SortingOrder'),
        IsActive=data.get('IsActive', True),
        UpdateDate=data.get('UpdateDate'),
        UpdateBy=data.get('UpdateBy'),
        Remark=data.get('Remark'),
    )

    return Response(
        {
            "message": "Division created successfully",
            "DivisionId": division.DivisionId
        },
        status=status.HTTP_201_CREATED
    )


@api_view(['GET'])
@permission_classes([AllowAny])
def get_division_for_edit(request):
    params = request.query_params

    try:
        if params.get('DivisionId'):
            division = Division.objects.get(DivisionId=params.get('DivisionId'))

        elif params.get('DivisionGeoCode'):
            division = Division.objects.get(
                DivisionGeoCode=params.get('DivisionGeoCode')
            )

        elif params.get('DivisionNewGeoCode'):
            division = Division.objects.get(
                DivisionNewGeoCode=params.get('DivisionNewGeoCode')
            )

        else:
            return Response(
                {"error": "Provide DivisionId or DivisionGeoCode or DivisionNewGeoCode"},
                status=status.HTTP_400_BAD_REQUEST
            )

    except Division.DoesNotExist:
        return Response(
            {"error": "Division not found"},
            status=status.HTTP_404_NOT_FOUND
        )

    data = {
        "DivisionId": division.DivisionId,
        "DivisionCode": division.DivisionCode,
        "DivisionGeoCode": division.DivisionGeoCode,
        "DivisionNewGeoCode": division.DivisionNewGeoCode,
        "DivisionName": division.DivisionName,
        "DivisionNameBn": division.DivisionNameBn,
        "DivisionNameNew": division.DivisionNameNew,
        "DivisionNameNewBn": division.DivisionNameNewBn,
        "SortingOrder": division.SortingOrder,
        "IsActive": division.IsActive,
        "UpdateDate": division.UpdateDate,
        "UpdateBy": division.UpdateBy,
        "Remark": division.Remark,
    }

    return Response(data, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([AllowAny])
def save_division_edit_changes(request):
    params = request.query_params

    try:
        if params.get('DivisionId'):
            division = Division.objects.get(DivisionId=params.get('DivisionId'))

        elif params.get('DivisionGeoCode'):
            division = Division.objects.get(
                DivisionGeoCode=params.get('DivisionGeoCode')
            )

        elif params.get('DivisionNewGeoCode'):
            division = Division.objects.get(
                DivisionNewGeoCode=params.get('DivisionNewGeoCode')
            )

        else:
            return Response(
                {"error": "Provide DivisionId or DivisionGeoCode or DivisionNewGeoCode"},
                status=status.HTTP_400_BAD_REQUEST
            )

    except Division.DoesNotExist:
        return Response(
            {"error": "Division not found"},
            status=status.HTTP_404_NOT_FOUND
        )

    data = request.data

    updatable_fields = [
        'DivisionCode',
        'DivisionGeoCode',
        'DivisionNewGeoCode',
        'DivisionName',
        'DivisionNameBn',
        'DivisionNameNew',
        'DivisionNameNewBn',
        'SortingOrder',
        'IsActive',
        'UpdateDate',
        'UpdateBy',
        'Remark',
    ]

    for field in updatable_fields:
        if field in data:
            setattr(division, field, data[field])

    division.save()

    return Response(
        {
            "message": "Division updated successfully",
            "DivisionId": division.DivisionId
        },
        status=status.HTTP_200_OK
    )


@api_view(['POST'])
@permission_classes([AllowAny])
def delete_division(request):
    division_id = request.query_params.get('DivisionId')
    division_geo = request.query_params.get('DivisionGeoCode')
    division_new_geo = request.query_params.get('DivisionNewGeoCode')

    if not any([division_id, division_geo, division_new_geo]):
        return Response(
            {"error": "Provide DivisionId or DivisionGeoCode or DivisionNewGeoCode"},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        if division_id:
            division = Division.objects.get(DivisionId=division_id)
        elif division_geo:
            division = Division.objects.get(DivisionGeoCode=division_geo)
        else:
            division = Division.objects.get(DivisionNewGeoCode=division_new_geo)

        division.delete()
        return Response(
            {"message": "Division deleted successfully"},
            status=status.HTTP_204_NO_CONTENT
        )

    except Division.DoesNotExist:
        return Response(
            {"error": "Division not found"},
            status=status.HTTP_404_NOT_FOUND
        )

# --------- ========= --------- ========= --------- =========

@api_view(["GET"])
@permission_classes([AllowAny])
def member_organizations_list(request):
    language = request.GET.get("lang", "en").lower()

    organizations = MemberOrganizations.objects.all().order_by("org_name")

    if language == "bn":
        # Return Bengali data
        data = []
        for org in organizations:
            data.append(
                {
                    "id": org.id,
                    "org_name": org.org_name_bn or org.org_name,
                    "org_short": org.org_short_bn or org.org_short,
                    "description": org.org_info_bn or org.org_info,
                    "short_name": org.org_short_bn or org.org_short,
                    "image_path": f"/storage/{org.image.name}" if org.image else None,
                    "website_url": org.website_url,
                }
            )
        return Response(data)
    else:
        # Return English data (default)
        data = []
        for org in organizations:
            data.append(
                {
                    "id": org.id,
                    "org_name": org.org_name,
                    "org_short": org.org_short,
                    "description": org.org_info,
                    "short_name": org.org_short,
                    "image_path": f"/storage/{org.image.name}" if org.image else None,
                    "website_url": org.website_url,
                }
            )
        print("Final English data:", data)
        return Response(data)



@api_view(["GET"])
@permission_classes([AllowAny])
def member_organization_detail(request, pk):
    language = request.GET.get("lang", "en").lower()
    
    try:
        organization = MemberOrganizations.objects.get(pk=pk)
        
        if language == "bn":
            # Return Bengali data
            data = {
                "id": organization.id,
                "org_name": organization.org_name_bn or organization.org_name,
                "org_short": organization.org_short_bn or organization.org_short,
                "description": organization.org_info_bn or organization.org_info,
                "image_path": f"/storage/{organization.image.name}" if organization.image else None,
                "website_url": organization.website_url,
            }
        else:
            # Return English data (default)
            data = {
                "id": organization.id,
                "org_name": organization.org_name,
                "org_short": organization.org_short,
                "description": organization.org_info,
                "image_path": f"/storage/{organization.image.name}" if organization.image else None,
                "website_url": organization.website_url,
            }
        
        return Response(data)
    
    except MemberOrganizations.DoesNotExist:
        return Response({"error": "Organization not found"}, status=404)
    



@api_view(["GET"])
@permission_classes([AllowAny])
def technical_committees_list(request):
    language = request.GET.get("lang", "en").lower()

    # Prefetch the related organization to avoid N+1 queries
    committees = (
        TechCommittees.objects.select_related("organization")
        .all()
    )

    if language == "bn":
        # Return Bengali data
        data = []
        for member in committees:
            # Get organization name - check if organization exists first
            org_name = ""
            if member.organization:
                org_name = (
                    member.organization.org_name_bn or member.organization.org_name
                )

            data.append(
                {
                    "id": member.id,
                    "designation": member.designation,
                    "committee_role": member.committee_role_bn or member.committee_role,
                    "organization": org_name,  # Use the organization name from FK
                    "image": f"/storage/{member.image.name}" if member.image else None,
                }
            )
        return Response(data)
    else:
        # Return English data (default)
        data = []
        for member in committees:
            # Get organization name - check if organization exists first
            org_name = ""
            if member.organization:
                org_name = member.organization.org_name

            data.append(
                {
                    "id": member.id,
                    "designation": member.designation,
                    "committee_role": member.committee_role,
                    "organization": org_name,  # Use the organization name from FK
                    "image": f"/storage/{member.image.name}" if member.image else None,
                }
            )
        return Response(data)


@api_view(["GET"])
@permission_classes([AllowAny])
def executive_committees_list(request):
    language = request.GET.get("lang", "en").lower()

    # Prefetch the related organization to avoid N+1 queries
    committees = (
        ExecCommittees.objects.select_related("organization")
        .all()
    )

    if language == "bn":
        # Return Bengali data
        data = []
        for member in committees:
            # Get organization name - check if organization exists first
            org_name = ""
            if member.organization:
                org_name = (
                    member.organization.org_name_bn or member.organization.org_name
                )

            data.append(
                {
                    "id": member.id,
                    "designation": member.designation,
                    "committee_role": member.committee_role_bn or member.committee_role,
                    "organization": org_name,  # Use the organization name from FK
                    "image": f"/storage/{member.image.name}" if member.image else None,
                }
            )
        return Response(data)
    else:
        # Return English data (default)
        data = []
        for member in committees:
            # Get organization name - check if organization exists first
            org_name = ""
            if member.organization:
                org_name = member.organization.org_name

            data.append(
                {
                    "id": member.id,
                    "designation": member.designation,
                    "committee_role": member.committee_role,
                    "organization": org_name,  # Use the organization name from FK
                    "image": f"/storage/{member.image.name}" if member.image else None,
                }
            )
        return Response(data)


@api_view(["GET"])
@permission_classes([AllowAny])
def focal_persons_list(request):
    language = request.GET.get("lang", "en").lower()
    
    # Get the base URL from request
    base_url = request.build_absolute_uri('/').rstrip('/')

    committees = (
        FocalPersons.objects.select_related("organization").all().order_by("id")
    )

    if language == "bn":
        data = []
        for member in committees:
            org_name = ""
            if member.organization:
                org_name = (
                    member.organization.org_name_bn or member.organization.org_name
                )

            # Construct proper URL for image
            image_url = None
            if member.image and member.image.name:
                # Remove leading slash if present to avoid double slashes
                image_path = member.image.name.lstrip('/')
                image_url = f"{base_url}/storage/{image_path}"
            else:
                image_url = None

            data.append(
                {
                    "id": member.id,
                    "name": member.name_bn or member.name,
                    "organization": org_name,
                    "designation": member.designation_bn or member.designation,
                    "phone": member.phone,
                    "email": member.email,
                    "image": image_url,
                    "name_bn": member.name_bn or member.name,
                    "designation_bn": member.designation_bn or member.designation,
                }
            )
        return Response(data)
    else:
        data = []
        for member in committees:
            org_name = ""
            if member.organization:
                org_name = member.organization.org_name

            # Construct proper URL for image
            image_url = None
            if member.image and member.image.name:
                # Remove leading slash if present to avoid double slashes
                image_path = member.image.name.lstrip('/')
                image_url = f"{base_url}/storage/{image_path}"
            else:
                image_url = None

            data.append(
                {
                    "id": member.id,
                    "name": member.name or member.name_bn,
                    "organization": org_name,
                    "designation": member.designation or member.designation_bn,
                    "phone": member.phone,
                    "email": member.email,
                    "image": image_url,
                    "name_bn": member.name_bn or member.name,
                    "designation_bn": member.designation_bn or member.designation,
                }
            )
        return Response(data)
    
    


@api_view(["GET"])
@permission_classes([AllowAny])
def gallery_list(request):
    language = request.GET.get("lang", "en").lower()

    # Assuming your model is named Gallery
    galleries = Gallery.objects.all().order_by("-created_at")  # Order by newest first

    if language == "bn":
        # Return Bengali data
        data = []
        for gallery in galleries:
            data.append(
                {
                    "id": gallery.id,
                    "title": gallery.title_bn or gallery.title,
                    "short_details": gallery.short_details_bn or gallery.short_details,
                    "created_at": gallery.created_at,
                    "image": (
                        f"/storage/{gallery.image.name}" if gallery.image else None
                    ),
                }
            )
        return Response(data)
    else:
        # Return English data (default)
        data = []
        for gallery in galleries:
            data.append(
                {
                    "id": gallery.id,
                    "title": gallery.title,
                    "short_details": gallery.short_details,
                    "created_at": gallery.created_at,
                    "image": (
                        f"/storage/{gallery.image.name}" if gallery.image else None
                    ),
                }
            )
        return Response(data)


@api_view(["GET"])
@permission_classes([AllowAny])
def metadata_list(request):
    # Get all metadata records ordered by id
    metadata_records = Metadata.objects.all().order_by("id")

    # Return English data
    data = [
        {
            "id": record.id,
            "title": record.title,
            "contributor": record.contributor,
            "abstract": record.abstract,
            "quality_and_extend": record.quality_and_extend,
            "completeness": record.completeness,
            "dataset_history": record.dataset_history,
            "production_purpose": record.production_purpose,
            "process_description": record.process_description,
            "dataset_type": record.dataset_type,
            "dataset_language": record.dataset_language,
            "additional_information": record.additional_information,
            "organization_id": record.organization_id,
            "created_at": record.created_at,
            "created_by": record.created_by,
            "updated_at": record.updated_at,
            "updated_by": record.updated_by,
        }
        for record in metadata_records
    ]
    return Response(data)



@api_view(["GET"])
@permission_classes([AllowAny])
def metadata_detail(request, pk):
    try:
        # Get specific metadata record
        metadata = Metadata.objects.get(pk=pk)
        data = {
            "id": metadata.id,
            "title": metadata.title,
            "abstract": metadata.abstract,
            "quality_and_extend": metadata.quality_and_extend,
            "completeness": metadata.completeness,
            "dataset_history": metadata.dataset_history,
            "production_purpose": metadata.production_purpose,
            "process_description": metadata.process_description,
            "dataset_type": metadata.dataset_type,
            "dataset_language": metadata.dataset_language,
            "additional_information": metadata.additional_information,
            "created_at": metadata.created_at,
            "created_by": metadata.created_by,
            "updated_at": metadata.updated_at,
            "updated_by": metadata.updated_by,
        }
        return Response(data)
    except Metadata.DoesNotExist:
        return Response(
            {"success": False, "message": "Metadata not found"},
            status=status.HTTP_404_NOT_FOUND,
        )



@api_view(["GET"])
@permission_classes([AllowAny])
def get_thematic_areas_with_metadata(request, organization_id):
    """
    Get all thematic areas with their metadata count and sample data for a specific organization.
    Shows ALL active thematic areas, even those with 0 metadata records.
    """
    try:
        # Verify organization exists
        organization = MemberOrganizations.objects.get(pk=organization_id)
        
        # Get all thematic areas that are active
        thematic_areas = ThematicArea.objects.filter(
            is_active=True
        ).order_by('sorting_order')
        
        result = []
        for thematic_area in thematic_areas:
            # Get metadata records for this organization AND this thematic area
            metadata_records = Metadata.objects.filter(
                organization=organization,
                thematic_area=thematic_area
            ).order_by('id')
            
            metadata_count = metadata_records.count()
            
            # Get first 2 records for sample data (if any exist)
            sample_metadata = []
            for record in metadata_records[:2]:
                sample_metadata.append({
                    "id": record.id,
                    "title": record.title,
                    "contributor": record.contributor,
                    "dataset_type": record.dataset_type,
                    "dataset_language": record.dataset_language,
                    "abstract": record.abstract[:100] + "..." if record.abstract and len(record.abstract) > 100 else record.abstract,
                })
            
            # Always include ALL active thematic areas (even with 0 count)
            result.append({
                "thematic_area_id": thematic_area.id,
                "thematic_area_name": thematic_area.thematic_area_name,
                "thematic_area_name_bn": thematic_area.thematic_area_name_bn,
                "metadata_count": metadata_count,
                "sample_metadata": sample_metadata,
                "comments": thematic_area.comments,
            })
        
        return Response({
            "success": True,
            "organization_id": organization_id,
            "organization_name": organization.org_name,
            "thematic_areas": result
        })
        
    except MemberOrganizations.DoesNotExist:
        return Response(
            {"success": False, "message": "Organization not found"},
            status=status.HTTP_404_NOT_FOUND,
        )
    except Exception as e:
        return Response(
            {"success": False, "message": str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )



@api_view(["GET"])
@permission_classes([AllowAny])
def get_metadata_by_thematic_area_filter(request, organization_id, thematic_area_id):
    """
    Get all metadata records for a specific organization and thematic area.
    This will be used when navigating to the metadata page filtered by thematic area.
    """
    try:
        organization = MemberOrganizations.objects.get(pk=organization_id)
        thematic_area = ThematicArea.objects.get(pk=thematic_area_id)
        
        metadata_records = Metadata.objects.filter(
            organization=organization,
            thematic_area=thematic_area
        ).order_by('id')
        
        # Return English data by default (language parameter can be added)
        data = []
        for record in metadata_records:
            data.append({
                "id": record.id,
                "title": record.title,
                "contributor": record.contributor,
                "abstract": record.abstract,
                "quality_and_extend": record.quality_and_extend,
                "completeness": record.completeness,
                "dataset_history": record.dataset_history,
                "production_purpose": record.production_purpose,
                "process_description": record.process_description,
                "dataset_type": record.dataset_type,
                "dataset_language": record.dataset_language,
                "additional_information": record.additional_information,
                "organization_id": record.organization_id,
                "thematic_area_id": record.thematic_area_id,
                "thematic_area_name": thematic_area.thematic_area_name,
                "created_at": record.created_at,
                "created_by": record.created_by,
                "updated_at": record.updated_at,
                "updated_by": record.updated_by,
            })
        
        return Response({
            "success": True,
            "organization_id": organization_id,
            "organization_name": organization.org_name,
            "thematic_area_id": thematic_area_id,
            "thematic_area_name": thematic_area.thematic_area_name,
            "metadata_count": len(data),
            "metadata": data
        })
        
    except MemberOrganizations.DoesNotExist:
        return Response(
            {"success": False, "message": "Organization not found"},
            status=status.HTTP_404_NOT_FOUND,
        )
    except ThematicArea.DoesNotExist:
        return Response(
            {"success": False, "message": "Thematic area not found"},
            status=status.HTTP_404_NOT_FOUND,
        )
    except Exception as e:
        return Response(
            {"success": False, "message": str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )



@api_view(["GET"])
@permission_classes([AllowAny])
def get_metadata_by_org_and_thematic_area(request, organization_id, thematic_area_id):
    """
    Get metadata records filtered by specific organization and thematic area.
    Returns only the metadata records that match both criteria.
    """
    try:
        # Verify organization exists
        organization = MemberOrganizations.objects.get(pk=organization_id)
        
        # Verify thematic area exists
        thematic_area = ThematicArea.objects.get(pk=thematic_area_id)
        
        # Get metadata records filtered by both organization and thematic area
        metadata_records = Metadata.objects.filter(
            organization=organization,
            thematic_area=thematic_area
        ).order_by('id')
        
        data = []
        for record in metadata_records:
            data.append({
                "id": record.id,
                "title": record.title,
                "contributor": record.contributor,
                "abstract": record.abstract,
                "quality_and_extend": record.quality_and_extend,
                "completeness": record.completeness,
                "dataset_history": record.dataset_history,
                "production_purpose": record.production_purpose,
                "process_description": record.process_description,
                "dataset_type": record.dataset_type,
                "dataset_language": record.dataset_language,
                "additional_information": record.additional_information,
                "organization_id": record.organization_id,
                "thematic_area_id": record.thematic_area_id,
                "thematic_area_name": thematic_area.thematic_area_name,
                "organization_name": organization.org_name,
                "created_at": record.created_at,
                "created_by": record.created_by,
                "updated_at": record.updated_at,
                "updated_by": record.updated_by,
            })
        
        return Response({
            "success": True,
            "organization_id": organization_id,
            "organization_name": organization.org_name,
            "thematic_area_id": thematic_area_id,
            "thematic_area_name": thematic_area.thematic_area_name,
            "metadata_count": len(data),
            "metadata": data
        })
        
    except MemberOrganizations.DoesNotExist:
        return Response(
            {"success": False, "message": "Organization not found"},
            status=status.HTTP_404_NOT_FOUND,
        )
    except ThematicArea.DoesNotExist:
        return Response(
            {"success": False, "message": "Thematic area not found"},
            status=status.HTTP_404_NOT_FOUND,
        )
    except Exception as e:
        return Response(
            {"success": False, "message": str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )



@api_view(["GET"])
@permission_classes([AllowAny])
def download_data_file(request, id):
    """
    API view to download the actual file from data_storage_url in ZIP format
    The downloaded file will be named as: Title.zip
    Example: Division Boundaries 2022.zip
    """
    try:
        # Get the record
        record = get_object_or_404(DataStorage, id=id)
        
        # Check if file exists in the record
        if not record.data_storage_url:
            return Response(
                {"error": f"No file associated with record ID {id}"},
                status=404
            )
        
        if not record.data_storage_url.name:
            return Response(
                {"error": "File name is empty"},
                status=404
            )
        
        # Get the file path
        file_path = record.data_storage_url.path
        
        # Check if file exists on disk
        if not os.path.exists(file_path):
            return Response(
                {"error": f"File not found on server at path: {file_path}"},
                status=404
            )
        
        # Get the original file name
        original_filename = os.path.basename(file_path)
        
        # Create filename in format: Title.zip
        # Example: Division Boundaries 2022.zip
        title = record.title or 'data_file'
        
        # Remove any special characters from title but keep spaces, hyphens, and underscores
        # Remove invalid filename characters
        safe_title = re.sub(r'[<>:"/\\|?*]', '', title)
        safe_title = safe_title.strip()  # Remove leading/trailing spaces
        
        # Create the filename with format: Title.zip (no ID)
        zip_filename = f"{safe_title}.zip"
        
        # Create a ZIP file in memory
        zip_buffer = io.BytesIO()
        
        with zipfile.ZipFile(zip_buffer, 'w', zipfile.ZIP_DEFLATED) as zip_file:
            # Read the original file
            with open(file_path, 'rb') as original_file:
                file_content = original_file.read()
                # Add the file to ZIP with its original name
                zip_file.writestr(original_filename, file_content)
        
        # Prepare the ZIP file for response
        zip_buffer.seek(0)
        
        # Create response with ZIP file
        response = HttpResponse(
            zip_buffer.getvalue(),
            content_type='application/zip'
        )
        
        # Set headers for ZIP download
        response['Content-Disposition'] = f'attachment; filename="{zip_filename}"'
        response['Content-Length'] = len(zip_buffer.getvalue())
        
        return response
        
    except DataStorage.DoesNotExist:
        return Response(
            {"error": f"DataStorage record with id {id} not found"},
            status=404
        )
    except Exception as e:
        import traceback
        error_details = traceback.format_exc()
        print(f"Download error: {str(e)}")
        print(error_details)
        return Response(
            {"error": f"Download failed: {str(e)}"},
            status=500
        )



@api_view(["GET"])
@permission_classes([AllowAny])
def get_data_view(request):
    """
    API view to retrieve all data storage records grouped by contributor, title, and data_type
    Supports language parameter for internationalization
    Dynamically returns file URLs from sub-folders based on data_type
    """
    # Get language parameter (default to 'en')
    lang = request.GET.get("lang", "en")
    
    # Get filter parameters
    data_type_filter = request.GET.get("data_type", None)
    contributor_filter = request.GET.get("contributor", None)
    
    # Get all data storage records ordered by created_at (newest first)
    queryset = DataStorage.objects.all().order_by("-created_at")
    
    # Apply filters if provided
    if data_type_filter:
        queryset = queryset.filter(data_type=data_type_filter)
    
    if contributor_filter:
        queryset = queryset.filter(contributor=contributor_filter)
    
    # Group by contributor, title, and data_type
    grouped_data = {}
    
    for record in queryset:
        # Create composite key for grouping
        group_key = f"{record.contributor}|{record.title}|{record.data_type}"
        
        # Build the data_storage_url - convert FileField to URL
        data_storage_url = None
        file_path = None
        
        if record.data_storage_url and record.data_storage_url.name:
            data_storage_url = record.data_storage_url.url
            file_path = record.data_storage_url.name
        
        # Map data_type to folder name for display
        folder_mapping = {
            'raster': 'raster',
            'tabular': 'tabular',
            'document': 'document',
            'shape': 'shape',
            'image': 'image'
        }
        
        folder_name = folder_mapping.get(record.data_type, 'other')
        
        # Prepare individual record data
        record_data = {
            "id": record.id,
            "short_description": record.short_description,
            "data_storage_url": data_storage_url,
            "file_name": os.path.basename(file_path) if file_path else None,
            "file_path": file_path,
            "folder": folder_name,
            "organization_id": record.organization_id,  # Add this line
            "created_at": record.created_at,
            "created_by": record.created_by,
            "updated_at": record.updated_at,
            "updated_by": record.updated_by
        }
        
        # Add language-specific fields if needed
        if lang == "bn":
            record_data["short_description_bn"] = record.short_description
        
        # If group doesn't exist, create it
        if group_key not in grouped_data:
            grouped_data[group_key] = {
                "contributor": record.contributor,
                "title": record.title,
                "data_type": record.data_type,
                "total_records": 0,
                "records": []
            }
        
        # Add record to group
        grouped_data[group_key]["records"].append(record_data)
        grouped_data[group_key]["total_records"] += 1
    
    # Convert to list for response
    grouped_list = list(grouped_data.values())
    
    # Sort by contributor and title
    grouped_list.sort(key=lambda x: (x["contributor"], x["title"]))
    
    # Return response with metadata (maintaining backward compatibility)
    response_data = {
        "count": len(grouped_list),
        "data": grouped_list,
        "total_individual_records": queryset.count(),
        "filters_applied": {
            "data_type": data_type_filter,
            "contributor": contributor_filter
        }
    }
    
    return Response(response_data)



@api_view(["GET"])
@permission_classes([AllowAny])
def get_data_by_type_view(request, data_type):
    """
    API view to retrieve data storage records by specific data type
    Example URLs:
    - /api/data/image/ - returns all image files
    - /api/data/document/ - returns all document files
    - /api/data/raster/ - returns all raster files
    - /api/data/tabular/ - returns all tabular files
    - /api/data/shape/ - returns all shape files
    """
    # Validate data_type
    valid_types = ['raster', 'tabular', 'document', 'shape', 'image']
    if data_type not in valid_types:
        return Response({
            "error": f"Invalid data type. Must be one of: {', '.join(valid_types)}"
        }, status=400)
    
    # Get records for the specified data type
    records = DataStorage.objects.filter(data_type=data_type).order_by("-created_at")
    
    # Prepare response data
    data = []
    for record in records:
        data_storage_url = None
        file_path = None
        
        if record.data_storage_url and record.data_storage_url.name:
            data_storage_url = record.data_storage_url.url
            file_path = record.data_storage_url.name
        
        record_data = {
            "id": record.id,
            "contributor": record.contributor,
            "title": record.title,
            "short_description": record.short_description,
            "data_type": record.data_type,
            "data_storage_url": data_storage_url,
            "file_name": os.path.basename(file_path) if file_path else None,
            "file_path": file_path,
            "created_at": record.created_at,
            "created_by": record.created_by
        }
        data.append(record_data)
    
    return Response({
        "count": len(data),
        "data_type": data_type,
        "data": data
    })



@api_view(["POST"])
@permission_classes([AllowAny])
def download_multiple_files(request):
    ids = request.data.get("ids", [])
    title = request.data.get("title", "download")

    if not ids:
        return Response({"error": "No file IDs provided"}, status=400)

    records = DataStorage.objects.filter(id__in=ids)

    if not records.exists():
        return Response({"error": "No files found"}, status=404)

    # 🔹 SINGLE FILE → direct download
    if records.count() == 1:
        record = records.first()
        return FileResponse(
            open(record.data_storage_url.path, 'rb'),
            as_attachment=True,
            filename=os.path.basename(record.data_storage_url.name)
        )

    # 🔹 MULTIPLE FILES → ZIP
    zip_buffer = BytesIO()

    with zipfile.ZipFile(zip_buffer, 'w') as zip_file:
        for record in records:
            if record.data_storage_url and os.path.exists(record.data_storage_url.path):
                zip_file.write(
                    record.data_storage_url.path,
                    arcname=os.path.basename(record.data_storage_url.name)
                )

    zip_buffer.seek(0)

    response = HttpResponse(zip_buffer, content_type='application/zip')
    response['Content-Disposition'] = f'attachment; filename="{title}.zip"'

    return response



@api_view(["GET"])
@permission_classes([AllowAny])
def get_thematic_areas_with_data(request, organization_id):
    """
    Get all thematic areas with their data count and sample data for a specific organization.
    Groups data storage records by thematic area for the given organization.
    """
    try:
        # Verify organization exists
        organization = MemberOrganizations.objects.get(pk=organization_id)
        
        # Get all thematic areas that are active
        thematic_areas = ThematicArea.objects.filter(
            is_active=True
        ).order_by('sorting_order')
        
        result = []
        for thematic_area in thematic_areas:
            # Get data records for this organization AND this thematic area
            data_records = DataStorage.objects.filter(
                organization=organization,
                thematic_area=thematic_area
            ).order_by('id')
            
            # Get first 2 records for sample data
            sample_data = []
            for record in data_records[:2]:
                data_storage_url = None
                file_path = None
                
                if record.data_storage_url and record.data_storage_url.name:
                    data_storage_url = record.data_storage_url.url
                    file_path = record.data_storage_url.name
                
                sample_data.append({
                    "id": record.id,
                    "title": record.title,
                    "contributor": record.contributor,
                    "data_type": record.data_type,
                    "short_description": record.short_description,
                    "data_storage_url": data_storage_url,
                    "file_name": os.path.basename(file_path) if file_path else None,
                })
            
            result.append({
                "thematic_area_id": thematic_area.id,
                "thematic_area_name": thematic_area.thematic_area_name,
                "thematic_area_name_bn": thematic_area.thematic_area_name_bn,
                "data_count": data_records.count(),
                "sample_data": sample_data,
                "comments": thematic_area.comments,
            })
        
        return Response({
            "success": True,
            "organization_id": organization_id,
            "organization_name": organization.org_name,
            "thematic_areas": result
        })
        
    except MemberOrganizations.DoesNotExist:
        return Response(
            {"success": False, "message": "Organization not found"},
            status=status.HTTP_404_NOT_FOUND,
        )
    except Exception as e:
        return Response(
            {"success": False, "message": str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )



@api_view(["GET"])
@permission_classes([AllowAny])
def get_data_by_org_and_thematic_area(request, organization_id, thematic_area_id):
    """
    Get data records filtered by specific organization and thematic area.
    Returns the data records that match both criteria in a grouped format.
    """
    try:
        # Verify organization exists
        organization = MemberOrganizations.objects.get(pk=organization_id)
        
        # Verify thematic area exists
        thematic_area = ThematicArea.objects.get(pk=thematic_area_id)
        
        # Get data records filtered by both organization and thematic area
        data_records = DataStorage.objects.filter(
            organization=organization,
            thematic_area=thematic_area
        ).order_by('-created_at')
        
        # Group by contributor, title, and data_type (similar to get_data_view)
        grouped_data = {}
        
        for record in data_records:
            # Create composite key for grouping
            group_key = f"{record.contributor}|{record.title}|{record.data_type}"
            
            # Build the data_storage_url
            data_storage_url = None
            file_path = None
            
            if record.data_storage_url and record.data_storage_url.name:
                data_storage_url = record.data_storage_url.url
                file_path = record.data_storage_url.name
            
            # Prepare individual record data
            record_data = {
                "id": record.id,
                "short_description": record.short_description,
                "data_storage_url": data_storage_url,
                "file_name": os.path.basename(file_path) if file_path else None,
                "file_path": file_path,
                "created_at": record.created_at,
                "created_by": record.created_by,
                "updated_at": record.updated_at,
                "updated_by": record.updated_by
            }
            
            # If group doesn't exist, create it
            if group_key not in grouped_data:
                grouped_data[group_key] = {
                    "contributor": record.contributor,
                    "title": record.title,
                    "data_type": record.data_type,
                    "total_records": 0,
                    "records": []
                }
            
            # Add record to group
            grouped_data[group_key]["records"].append(record_data)
            grouped_data[group_key]["total_records"] += 1
        
        # Convert to list for response
        grouped_list = list(grouped_data.values())
        
        # Sort by contributor and title
        grouped_list.sort(key=lambda x: (x["contributor"], x["title"]))
        
        return Response({
            "success": True,
            "organization_id": organization_id,
            "organization_name": organization.org_name,
            "thematic_area_id": thematic_area_id,
            "thematic_area_name": thematic_area.thematic_area_name,
            "data_count": len(grouped_list),
            "total_individual_records": data_records.count(),
            "data": grouped_list
        })
        
    except MemberOrganizations.DoesNotExist:
        return Response(
            {"success": False, "message": "Organization not found"},
            status=status.HTTP_404_NOT_FOUND,
        )
    except ThematicArea.DoesNotExist:
        return Response(
            {"success": False, "message": "Thematic area not found"},
            status=status.HTTP_404_NOT_FOUND,
        )
    except Exception as e:
        return Response(
            {"success": False, "message": str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )



@api_view(["GET"])
@permission_classes([AllowAny])
def get_filtered_data_view(request):
    """
    API view to retrieve data storage records filtered by organization and/or thematic area.
    Returns grouped data in the same format as get_data_view but with organization/thematic filters.
    
    Query Parameters:
    - organization_id: Filter by organization
    - thematic_area_id: Filter by thematic area
    - data_type: Filter by data type
    - contributor: Filter by contributor
    - lang: Language parameter (en/bn)
    """
    # Get language parameter (default to 'en')
    lang = request.GET.get("lang", "en")
    
    # Get filter parameters
    organization_id = request.GET.get("organization_id", None)
    thematic_area_id = request.GET.get("thematic_area_id", None)
    data_type_filter = request.GET.get("data_type", None)
    contributor_filter = request.GET.get("contributor", None)
    
    # Get all data storage records ordered by created_at (newest first)
    queryset = DataStorage.objects.all().order_by("-created_at")
    
    # Apply filters if provided
    if organization_id:
        try:
            organization = MemberOrganizations.objects.get(pk=organization_id)
            queryset = queryset.filter(organization=organization)
        except MemberOrganizations.DoesNotExist:
            return Response(
                {"error": "Organization not found"},
                status=status.HTTP_404_NOT_FOUND
            )
    
    if thematic_area_id:
        try:
            thematic_area = ThematicArea.objects.get(pk=thematic_area_id)
            queryset = queryset.filter(thematic_area=thematic_area)
        except ThematicArea.DoesNotExist:
            return Response(
                {"error": "Thematic area not found"},
                status=status.HTTP_404_NOT_FOUND
            )
    
    if data_type_filter:
        queryset = queryset.filter(data_type=data_type_filter)
    
    if contributor_filter:
        queryset = queryset.filter(contributor=contributor_filter)
    
    # Group by contributor, title, and data_type
    grouped_data = {}
    
    for record in queryset:
        # Create composite key for grouping
        group_key = f"{record.contributor}|{record.title}|{record.data_type}"
        
        # Build the data_storage_url - convert FileField to URL
        data_storage_url = None
        file_path = None
        
        if record.data_storage_url and record.data_storage_url.name:
            data_storage_url = record.data_storage_url.url
            file_path = record.data_storage_url.name
        
        # Get thematic area name
        thematic_area_name = record.thematic_area.thematic_area_name if record.thematic_area else None
        
        # Prepare individual record data
        record_data = {
            "id": record.id,
            "short_description": record.short_description,
            "data_storage_url": data_storage_url,
            "file_name": os.path.basename(file_path) if file_path else None,
            "file_path": file_path,
            "organization_id": record.organization_id,
            "thematic_area_id": record.thematic_area_id,
            "thematic_area_name": thematic_area_name,
            "created_at": record.created_at,
            "created_by": record.created_by,
            "updated_at": record.updated_at,
            "updated_by": record.updated_by
        }
        
        # Add language-specific fields if needed
        if lang == "bn":
            record_data["short_description_bn"] = record.short_description
        
        # If group doesn't exist, create it
        if group_key not in grouped_data:
            grouped_data[group_key] = {
                "contributor": record.contributor,
                "title": record.title,
                "data_type": record.data_type,
                "thematic_area_name": thematic_area_name,
                "organization_id": record.organization_id,
                "total_records": 0,
                "records": []
            }
        
        # Add record to group
        grouped_data[group_key]["records"].append(record_data)
        grouped_data[group_key]["total_records"] += 1
    
    # Convert to list for response
    grouped_list = list(grouped_data.values())
    
    # Sort by contributor and title
    grouped_list.sort(key=lambda x: (x["contributor"] or "", x["title"] or ""))
    
    # Build response with filter info
    response_data = {
        "count": len(grouped_list),
        "data": grouped_list,
        "total_individual_records": queryset.count(),
        "filters_applied": {
            "organization_id": organization_id,
            "thematic_area_id": thematic_area_id,
            "data_type": data_type_filter,
            "contributor": contributor_filter
        }
    }
    
    # Add organization and thematic area names if filtered
    if organization_id:
        try:
            org = MemberOrganizations.objects.get(pk=organization_id)
            response_data["organization_name"] = org.org_name
        except MemberOrganizations.DoesNotExist:
            pass
    
    if thematic_area_id:
        try:
            ta = ThematicArea.objects.get(pk=thematic_area_id)
            response_data["thematic_area_name"] = ta.thematic_area_name
        except ThematicArea.DoesNotExist:
            pass
    
    return Response(response_data)



@api_view(["POST"])
@permission_classes([AllowAny])
def showGeocodeSidebarMap(request, layerName):
    try:
        # Parse request body
        data = json.loads(request.body)
        requested_layer_id = data.get('layer', layerName)
        
        # Get layer info from database
        try:
            layer = GeoportalMapLayer.objects.get(category_id=requested_layer_id)
            
            # Return success response
            return JsonResponse({
                'success': True,
                'layer': requested_layer_id,
                'url': layer.category_url,
                'display_name': layer.category_display_name,
            })
            
        except GeocodeMapLayer.DoesNotExist:
            # Layer not in database - still return success
            return JsonResponse({
                'success': True,
                'message': f'Layer {requested_layer_id} processed (not in database)',
                'warning': 'Layer not found in database'
            })
            
    except json.JSONDecodeError:
        return JsonResponse({
            'success': False,
            'error': 'Invalid JSON payload'
        }, status=400)
    except Exception as e:
        return JsonResponse({
            'success': False,
            'error': str(e)
        }, status=500)


@api_view(["GET"])
@permission_classes([AllowAny])
def getGeocodeMapSidebarCategory(request):

    layers = GeoportalMapLayer.objects.filter(
        is_geo_code_layer=True
    ).order_by("sub_category", "sorting_order")

    grouped = {}

    for layer in layers:
        group = layer.sub_category or "Other"

        if group not in grouped:
            grouped[group] = []

        grouped[group].append({
            "layer_id": layer.category_id,
            "layer_display_name": layer.category_display_name,
        })

    return JsonResponse({"success": True, "data": grouped})
    
    
@api_view(["GET"])
@permission_classes([AllowAny])
def get_geoportal_map_content(request):

    # Get all layers, ordered by main_category then SortingOrder
    layers = GeoportalMapLayer.objects.order_by("main_category", "sorting_order")

    response_data = {
        "main_categories": [],
        "layers_by_main_category": {}
    }

    for layer in layers:
        main_cat = layer.main_category or "Other"

        if main_cat not in response_data["layers_by_main_category"]:
            response_data["layers_by_main_category"][main_cat] = {
                "with_subcategory": {},
                "without_subcategory": []
            }
            response_data["main_categories"].append(main_cat)

        if layer.sub_category:
            sub_cat = layer.sub_category

            if sub_cat not in response_data["layers_by_main_category"][main_cat]["with_subcategory"]:
                response_data["layers_by_main_category"][main_cat]["with_subcategory"][sub_cat] = []

            response_data["layers_by_main_category"][main_cat]["with_subcategory"][sub_cat].append({
                "id": layer.id,
                "category_id": layer.category_id,
                "category_display_name": layer.category_display_name or layer.sub_category or "Unnamed Layer",
                "category_url": layer.category_url,
                "sorting_order": layer.sorting_order or 0
            })
        else:
            response_data["layers_by_main_category"][main_cat]["without_subcategory"].append({
                "id": layer.id,
                "category_id": layer.category_id,
                "category_display_name": layer.category_display_name or "Unnamed Layer",
                "category_url": layer.category_url,
                "sorting_order": layer.sorting_order or 0
            })

    return JsonResponse({"success": True, "data": response_data})


@api_view(["GET"])
@permission_classes([AllowAny])
def show_geoportal_sidebar_map(request):
    layers = GeoportalMapLayer.objects.all()

    data = [
        {
            "layer_id": layer.category_id,
            "name": layer.category_display_name,
            "url": layer.category_url,
        }
        for layer in layers
    ]

    return Response(data)





# -------- Admin Boundary for Geocode -----------

@api_view(["GET"])
@permission_classes([AllowAny])
def get_divisions_for_geocode(request):
    divisions = GeoDivision.objects.all().order_by('division_name')
    data = [
        {
            'div_id': div.division_id,
            'div_geo_code': div.division_geo_code,
            'div_code': div.division_code,
            'div_name_en': div.division_name,
            'div_name_bn': div.division_name_bn,
        }
        for div in divisions
    ]
    return JsonResponse(data, safe=False)


@api_view(["GET"])
@permission_classes([AllowAny])
def get_districts_for_geocode(request):
    division_geo_code = request.GET.get('division_geo_code')
    if not division_geo_code:
        return JsonResponse([], safe=False)
    
    districts = GeoDistrict.objects.filter(division_geo_code=division_geo_code).order_by('district_name')
    data = [
        {
            'dist_id': dist.district_id,
            'dist_geo_code': dist.district_geo_code,
            'dist_code': dist.district_code,
            'dist_name_en': dist.district_name,
            'dist_name_bn': dist.district_name_bn,
            'division_id': dist.division_id
        }
        for dist in districts
    ]
    return JsonResponse(data, safe=False)


@api_view(["GET"])
@permission_classes([AllowAny])
def get_city_corporations_for_geocode(request):
    district_geo_code = request.GET.get('district_geo_code')
    if not district_geo_code:
        return JsonResponse([], safe=False)
    
    cityCrop = GeoCityCorporation.objects.filter(district_geo_code=district_geo_code).order_by('city_corporation_name')
    data = [
        { 
            'city_geo_code': city.city_corporation_geo_code,
            'city_code': city.city_corporation_code,
            'city_name_bn': city.city_corporation_name_bn, 
            'city_name_en': city.city_corporation_name, 
            'city_id': city.city_corporation_id 
        } for city in cityCrop
    ]
    
    return JsonResponse(data, safe=False)

    
@api_view(["GET"])
@permission_classes([AllowAny])
def get_upazilas_for_geocode(request):
    district_geo_code = request.GET.get('district_geo_code')
    if not district_geo_code:
        return JsonResponse([], safe=False)
    
    upazilas = GeoUpazila.objects.filter(district_geo_code=district_geo_code).order_by('upazila_name')
    data = [
        { 
            'upz_geo_code': upz.upazila_geo_code,
            'upz_code': upz.upazila_code,
            'upz_name_bn': upz.upazila_name_bn, 
            'upz_name_en': upz.upazila_name, 
            'upz_id': upz.upazila_id 
        } for upz in upazilas
    ]
    return JsonResponse(data, safe=False)


@api_view(["GET"])
@permission_classes([AllowAny])
def get_upazilas_by_city_corporation_for_geocode(request):
    city_corporation_geo_code = request.GET.get('city_corporation_geo_code')
    if not city_corporation_geo_code:
        return JsonResponse([], safe=False)
    
    upazilas = GeoUpazila.objects.filter(city_corporation_geo_code=city_corporation_geo_code).order_by('upazila_name')
    data = [
        { 
            'upz_geo_code': upz.upazila_geo_code,
            'upz_code': upz.upazila_code,
            'upz_name_bn': upz.upazila_name_bn, 
            'upz_name_en': upz.upazila_name, 
            'upz_id': upz.upazila_id 
        } for upz in upazilas
    ]
    return JsonResponse(data, safe=False)



@api_view(["GET"])
@permission_classes([AllowAny])
def get_upazilas_outer_city_corporation_for_geocode(request):
    district_geo_code = request.GET.get('district_geo_code')
    if not district_geo_code:
        return JsonResponse([], safe=False)
    upazilas = GeoUpazila.objects.filter(district_geo_code=district_geo_code, is_city_corporation=False).order_by('upazila_name')
    data = [
        { 
            'upz_geo_code': upz.upazila_geo_code,
            'upz_code': upz.upazila_code,
            'upz_name_bn': upz.upazila_name_bn,
            'upz_name_en': upz.upazila_name,
            'upz_id': upz.upazila_id
        } for upz in upazilas
    ]
    return JsonResponse(data, safe=False)



@api_view(["GET"])
@permission_classes([AllowAny])
def get_municipalities_for_geocode(request):
    upazila_geo_code = request.GET.get('upazila_geo_code')
    if not upazila_geo_code:
        return JsonResponse([], safe=False)
    
    municipl = GeoMunicipality.objects.filter(upazila_geo_code=upazila_geo_code).order_by('municipality_name')
    data = [
        {
            'mun_name_bn': mun.municipality_name_bn, 
            'mun_name_en': mun.municipality_name, 
            'mun_id': mun.municipality_id, 
            'mun_geo_code': mun.municipality_geo_code,
            'mun_code': mun.municipality_code
        } for mun in municipl
    ]
    return JsonResponse(data, safe=False)


@api_view(["GET"])
@permission_classes([AllowAny])
def get_unions_for_geocode(request):
    upazila_geo_code = request.GET.get('upazila_geo_code')
    if not upazila_geo_code:
        return JsonResponse([], safe=False)
    
    unions = GeoUnion.objects.filter(upazila_geo_code=upazila_geo_code, is_municipality=False).order_by('union_name')
    data = [
        {   'uni_name_bn': union.union_name_bn, 
            'uni_name_en': union.union_name, 
            'uni_id': union.union_id, 
            'uni_geo_code': union.union_geo_code, 
            'uni_code': union.union_code
        } for union in unions
    ]
    return JsonResponse(data, safe=False)



@api_view(["GET"])
@permission_classes([AllowAny])
def get_unions_outer_municipality_for_geocode(request):
    upazila_geo_code = request.GET.get('upazila_geo_code')
    if not upazila_geo_code:
        return JsonResponse([], safe=False)
    unions = GeoUnion.objects.filter(upazila_geo_code=upazila_geo_code, is_municipality=False).order_by('union_name')
    data = [
        {   'uni_name_bn': union.union_name_bn, 
            'uni_name_en': union.union_name,
            'uni_id': union.union_id,
            'uni_geo_code': union.union_geo_code,
            'uni_code': union.union_code
        } for union in unions
    ]
    return JsonResponse(data, safe=False)



@api_view(["GET"])
@permission_classes([AllowAny])
def get_unions_by_municipality_for_geocode(request):
    municipality_geo_code = request.GET.get('municipality_geo_code')
    if not municipality_geo_code:
        return JsonResponse([], safe=False)

    unions = GeoUnion.objects.filter(municipality_geo_code=municipality_geo_code).order_by('union_name')
    data = [
        {   'uni_name_bn': union.union_name_bn, 
            'uni_name_en': union.union_name, 
            'uni_id': union.union_id, 
            'uni_geo_code': union.union_geo_code, 
            'uni_code': union.union_code
        } for union in unions
    ]
    return JsonResponse(data, safe=False)


@api_view(["GET"])
@permission_classes([AllowAny])
def get_mouzas_for_geocode(request):
    union_geo_code = request.GET.get('union_geo_code')
    if not union_geo_code:
        return JsonResponse([], safe=False)
    
    mouzas = GeoMauza.objects.filter(union_geo_code=union_geo_code).order_by('mauza_name')
    data = [
        {   'muz_geo_code': mouza.mauza_geo_code, 
            'muz_name_bn': mouza.mauza_name_bn, 
            'muz_name_en': mouza.mauza_name, 
            'muz_id': mouza.mauza_id,
            'muz_code': mouza.mauza_code
        } for mouza in mouzas
    ]
    return JsonResponse(data, safe=False)



@api_view(["GET"])
@permission_classes([AllowAny])
def get_villages_for_geocode(request):
    mouza_geo_code = request.GET.get('mouza_geo_code')
    if not mouza_geo_code:
        return JsonResponse([], safe=False)
    
    villages = GeoVillage.objects.filter(mauza_geo_code=mouza_geo_code).order_by('village_name')
    data = [
        {   'vilg_geo_code': village.village_geo_code, 
            'vilg_name_bn': village.village_name_bn, 
            'vilg_name_en': village.village_name, 
            'vilg_id': village.village_id,
            'vilg_code': village.village_code
        } for village in villages
    ]
    return JsonResponse(data, safe=False)



@api_view(["POST"])
@permission_classes([AllowAny])
def correction_data(request):
    """
    API endpoint to get correction data based on selected criteria
    """
    try:
        # Parse JSON data from request
        data = json.loads(request.body)
        
        # Extract form data
        correction_level = data.get('correction_level')
        division_geo_code = data.get('division')
        district_geo_code = data.get('district')
        city_corporation_geo_code = data.get('city_corporation')
        municipality_geo_code = data.get('municipality')
        upazila_geo_code = data.get('upazila')
        union_geo_code = data.get('union')
        mauza_geo_code = data.get('mouza')
        village_geo_code = data.get('village')
        
        print(f"Correction Level: {correction_level}")
        print(f"Division: {division_geo_code}")
        print(f"District: {district_geo_code}")
        print(f"City Corporation: {city_corporation_geo_code}")
        print(f"Municipality: {municipality_geo_code}")
        print(f"Upazila: {upazila_geo_code}")
        print(f"Union: {union_geo_code}")
        print(f"Mauza: {mauza_geo_code}")
        print(f"Village: {village_geo_code}")
        
        # Validate required fields
        if not correction_level or not division_geo_code or not district_geo_code:
            return JsonResponse({
                'success': False,
                'message': 'Correction Level, Division and District are required'
            }, status=400)
        
        results = []
        data_field = []
        
        # DIVISION - Level 1
        if correction_level == '1':
            model_class = GeoDivision
            
            if division_geo_code == 'all':
                queryset = model_class.objects.all()
            else:
                queryset = model_class.objects.filter(division_geo_code=division_geo_code)
            
            results = list(queryset.values(
                'division_id', 'division_name', 'division_name_bn', 'land_area', 'river_area', 'forest_area', 'status'
            ))
            
            for item in results:
                item['row_id'] = item.pop('division_id', None)
            
            data_field = [
                'division_name', 'division_name_bn', 'land_area', 'river_area', 'forest_area', 'status'
            ]
        
        # DISTRICT - Level 2
        elif correction_level == '2':
            model_class = GeoDistrict
            
            if district_geo_code == 'all':
                queryset = model_class.objects.filter(division_geo_code=division_geo_code)
            else:
                queryset = model_class.objects.filter(district_geo_code=district_geo_code)
            
            results = list(queryset.values(
                'district_id', 'district_name', 'district_name_bn', 'land_area', 'river_area', 'forest_area', 'status'
            ))
            
            for item in results:
                item['row_id'] = item.pop('district_id', None)
            
            data_field = [
                'district_name', 'district_name_bn', 'land_area', 'river_area', 'forest_area', 'status'
            ]
        
        # CITY CORPORATION - Level 3
        elif correction_level == '3':
            model_class = GeoCityCorporation
            
            if city_corporation_geo_code and city_corporation_geo_code != 'all' and city_corporation_geo_code != 'null':
                queryset = model_class.objects.filter(city_corporation_geo_code=city_corporation_geo_code)
            else:
                queryset = model_class.objects.filter(district_geo_code=district_geo_code)
            
            results = list(queryset.values(
                'city_corporation_id', 'city_corporation_name', 'city_corporation_name_bn', 'land_area', 'river_area', 'forest_area', 'status'
            ))
            
            for item in results:
                item['row_id'] = item.pop('city_corporation_id', None)
            
            data_field = [
                'city_corporation_name', 'city_corporation_name_bn', 'land_area', 'river_area', 'forest_area', 'status'
            ]
        
        # UPAZILA - Level 4
        elif correction_level == '4':
            model_class = GeoUpazila
            
            if upazila_geo_code and upazila_geo_code != 'all' and upazila_geo_code != 'null':
                # Specific upazila
                queryset = model_class.objects.filter(upazila_geo_code=upazila_geo_code)
            else:
                # All upazilas in the district
                queryset = model_class.objects.filter(district_geo_code=district_geo_code)
            
            results = list(queryset.values(
                'upazila_id', 'upazila_name', 'upazila_name_bn', 'land_area', 'river_area', 'forest_area', 'status'
            ))
            
            for item in results:
                item['row_id'] = item.pop('UpazilaId', None)
            
            data_field = [
                'upazila_name', 'upazila_name_bn', 'land_area', 'river_area', 'forest_area', 'status'
            ]
        
        # MUNICIPALITY - Level 5
        elif correction_level == '5':
            model_class = GeoMunicipality
            
            try:
                district = GeoDistrict.objects.filter(district_geo_code=district_geo_code).first()
                district_id = district.DistrictId if district else None
            except:
                district_id = None
            
            if municipality_geo_code and municipality_geo_code != 'all' and municipality_geo_code != 'null':
                # Specific municipality
                queryset = model_class.objects.filter(municipality_geo_code=municipality_geo_code)
            elif upazila_geo_code and upazila_geo_code != 'all' and upazila_geo_code != 'null':
                # Municipalities in specific upazila
                queryset = model_class.objects.filter(upazila_geo_code=upazila_geo_code)
            else:
                # All municipalities in the district
                queryset = model_class.objects.filter(district_geo_code=district_geo_code)
            
            results = list(queryset.values(
                'municipality_id', 'municipality_name', 'municipality_name_bn', 'land_area', 'river_area', 'forest_area', 'rmo'
            ))
            
            for item in results:
                item['row_id'] = item.pop('municipality_id', None)
            
            data_field = [
                'municipality_name', 'municipality_name_bn', 'land_area', 'river_area', 'forest_area', 'rmo'
            ]
        
        # UNION - Level 6
        elif correction_level == '6':
            model_class = GeoUnion
            
            if union_geo_code and union_geo_code != 'all' and union_geo_code != 'null':
                # Specific union
                queryset = model_class.objects.filter(union_geo_code=union_geo_code)
            else:
                # All unions in the upazila
                queryset = model_class.objects.filter(upazila_geo_code=upazila_geo_code)
            
            results = list(queryset.values(
                'union_id', 'union_name', 'union_name_bn', 'land_area', 'river_area', 'forest_area', 'status'
            ))
            
            for item in results:
                item['row_id'] = item.pop('union_id', None)
            
            data_field = [
                'union_name', 'union_name_bn', 'land_area', 'river_area', 'forest_area', 'status'
            ]
        
        # MAUZA - Level 7
        elif correction_level == '7':
            model_class = GeoMauza
            
            if mauza_geo_code and mauza_geo_code != 'all' and mauza_geo_code != 'null':
                # Specific mauza
                queryset = model_class.objects.filter(mauza_geo_code=mauza_geo_code)
            else:
                # All mauzas in the union
                queryset = model_class.objects.filter(union_geo_code=union_geo_code)
            
            results = list(queryset.values(
                'mauza_id', 'mauza_name', 'mauza_name_bn', 'land_area', 'river_area', 'forest_area', 'rmo', 'jl_no'
            ))
            
            for item in results:
                item['row_id'] = item.pop('mauza_id', None)
            
            data_field = [
                'mauza_name', 'mauza_name_bn', 'land_area', 'river_area', 'forest_area', 'rmo', 'jl_no'
            ]
        
        # VILLAGE - Level 8
        elif correction_level == '8':
            model_class = GeoVillage
            
            if village_geo_code and village_geo_code != 'all' and village_geo_code != 'null':
                # Specific village
                queryset = model_class.objects.filter(village_geo_code=village_geo_code)
            else:
                # All villages in the mauza
                queryset = model_class.objects.filter(mauza_geo_code=mauza_geo_code)
            
            results = list(queryset.values(
                'village_id', 'village_name', 'village_name_bn', 'land_area', 'river_area', 'forest_area', 'rmo', 'jl_no'
            ))
            
            for item in results:
                item['row_id'] = item.pop('village_id', None)
            
            data_field = [
                'village_name', 'village_name_bn', 'land_area', 'river_area', 'forest_area', 'rmo', 'jl_no'
            ]
        
        else:
            return JsonResponse({
                'success': False,
                'message': 'Invalid Correction Level'
            }, status=400)
        
        # Return the response
        return JsonResponse({
            'success': True,
            'data': results,
            'fields': data_field,
            'lables': data_field,  # Keep for backward compatibility
            'count': len(results)
        })
        
    except json.JSONDecodeError:
        return JsonResponse({
            'success': False,
            'message': 'Invalid JSON data'
        }, status=400)
    except Exception as e:
        import traceback
        traceback.print_exc()
        return JsonResponse({
            'success': False,
            'message': f'Server error: {str(e)}'
        }, status=500)



@api_view(["GET"])
@permission_classes([AllowAny])
def get_details_by_id(request, model_name, row_id):
    model_map = {
        'divisions': GeoDivision,
        'districts': GeoDistrict,
        'city_corporations': GeoCityCorporation,
        'upazilas': GeoUpazila,
        'municipalities': GeoMunicipality,
        'unions': GeoUnion,
        'mouzas': GeoMauza,
        'villages': GeoVillage,
    }

    id_field_map = {
        'divisions': 'division_id',
        'districts': 'district_id',
        'city_corporations': 'city_corporation_id',
        'upazilas': 'upazila_id',
        'municipalities': 'municipality_id',
        'unions': 'union_id',
        'mouzas': 'mauza-id',
        'villages': 'village_id',
    }

    model = model_map.get(model_name)
    id_field = id_field_map.get(model_name)

    if not model or not id_field:
        return JsonResponse({'error': 'Invalid model name'}, status=400)

    try:
        obj = model.objects.get(**{id_field: row_id})
        data = model_to_dict(obj, exclude=['sorting_order'])
        return JsonResponse(data)
    except model.DoesNotExist:
        return JsonResponse({'error': 'Record not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

    
    
    
@api_view(["GET"])
@permission_classes([AllowAny])
def get_edit_by_id(request, model_name, row_id):
    model_map = {
        'divisions': GeoDivision,
        'districts': GeoDistrict,
        'city_corporations': GeoCityCorporation,
        'upazilas': GeoUpazila,
        'municipalities': GeoMunicipality,
        'unions': GeoUnion,
        'mouzas': GeoMauza,
        'villages': GeoVillage,
    }

    id_field_map = {
        'divisions': 'division_id',
        'districts': 'district_id',
        'city_corporations': 'city_corporation_id',
        'upazilas': 'upazila_id',
        'municipalities': 'municipality_id',
        'unions': 'union_id',
        'mouzas': 'mauza-id',
        'villages': 'village_id',
    }

    model = model_map.get(model_name)
    id_field = id_field_map.get(model_name)

    if not model or not id_field:
        return JsonResponse({'error': 'Invalid model name'}, status=400)

    try:
        obj = model.objects.get(**{id_field: row_id})
        data = model_to_dict(obj, exclude=['sorting_order'])
        return JsonResponse(data)
    except model.DoesNotExist:
        return JsonResponse({'error': 'Record not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)
    
    
    
@api_view(["GET", "PUT"])
@permission_classes([AllowAny])
def save_edit_by_id(request, model_name, row_id):
    model_map = {
        'divisions': GeoDivision,
        'districts': GeoDistrict,
        'city_corporations': GeoCityCorporation,
        'upazilas': GeoUpazila,
        'municipalities': GeoMunicipality,
        'unions': GeoUnion,
        'mouzas': GeoMauza,
        'villages': GeoVillage,
    }

    id_field_map = {
        'divisions': 'division_id',
        'districts': 'district_id',
        'city_corporations': 'city_corporation_id',
        'upazilas': 'upazila_id',
        'municipalities': 'municipality_id',
        'unions': 'union_id',
        'mouzas': 'mauza-id',
        'villages': 'village_id',
    }

    model = model_map.get(model_name)
    id_field = id_field_map.get(model_name)

    if not model or not id_field:
        return JsonResponse({'success': False, 'message': 'Invalid model name'}, status=400)

    try:
        obj = model.objects.get(**{id_field: row_id})

        # 👉 GET = load for edit
        if request.method == "GET":
            data = model_to_dict(obj, exclude=['sorting_order'])
            return JsonResponse(data, safe=False)

        # 👉 PUT = save edit
        elif request.method == "PUT":
            data = request.data

            for field, value in data.items():
                if field in ['id', 'row_id', id_field]:
                    continue
                if hasattr(obj, field):
                    setattr(obj, field, value)

            obj.save()

            return JsonResponse({
                "success": True,
                "message": "Updated successfully",
                "data": model_to_dict(obj)
            })

    except model.DoesNotExist:
        return JsonResponse({'success': False, 'message': 'Record not found'}, status=404)
    except Exception as e:
        return JsonResponse({'success': False, 'message': str(e)}, status=500)
    
    

@api_view(["DELETE"])
@permission_classes([AllowAny])
def delete_by_id(request, model_name, row_id):
    model_map = {
        'divisions': GeoDivision,
        'districts': GeoDistrict,
        'city_corporations': GeoCityCorporation,
        'upazilas': GeoUpazila,
        'municipalities': GeoMunicipality,
        'unions': GeoUnion,
        'mouzas': GeoMauza,
        'villages': GeoVillage,
    }

    model = model_map.get(model_name)

    if not model:
        return JsonResponse({'success': False, 'message': 'Invalid model name'}, status=400)

    try:
        obj = model.objects.get(pk=row_id)   # ✅ THIS is the key fix
        obj.delete()

        return JsonResponse({'success': True, 'message': 'Deleted successfully'})

    except model.DoesNotExist:
        return JsonResponse({'success': False, 'message': 'Record not found'}, status=404)
    
    
    
    
    
###### 

@api_view(["POST"])
@permission_classes([AllowAny])
def suggest_new_geocode(request):
    """
    Suggest a new geocode based on alphabetical arrangement
    Expected JSON payload:
    {
        "level": "1|2|3|4|5|6|7|8",
        "parent_geo_codes": {
            "division": "xx",
            "district": "xxxx",
            "upazila": "xxxxxx",
            "union": "xxxxxxxx",
            "mouza": "xxxxxxxxxx"
        },
        "new_name": "New Name"
    }
    """
    try:
        data = json.loads(request.body)
        level = data.get('level')
        new_name = data.get('new_name', '').strip()
        parent_codes = data.get('parent_geo_codes', {})

        if not new_name:
            return JsonResponse({
                'success': False,
                'message': 'New name is required'
            })

        # Get existing entities based on level
        entities = []
        geo_code_field = ''
        name_field = ''
        
        if level == '1':  # Division
            entities = GeoDivision.objects.all().values('division_geo_code', 'division_name')
            geo_code_field = 'division_geo_code'
            name_field = 'division_name'
            
        elif level == '2':  # District
            division_code = parent_codes.get('division')
            if not division_code:
                return JsonResponse({
                    'success': False,
                    'message': 'Division code required for district'
                })
            entities = GeoDistrict.objects.filter(
                division_geo_code=division_code
            ).values('district_geo_code', 'district_name')
            geo_code_field = 'district_geo_code'
            name_field = 'district_name'
            
        elif level == '3':  # City Corporation
            district_code = parent_codes.get('district')
            if not district_code:
                return JsonResponse({
                    'success': False,
                    'message': 'District code required for city corporation'
                })
            entities = GeoCityCorporation.objects.filter(
                district_geo_code=district_code
            ).values('city_corporation_geo_code', 'city_corporation_name')
            geo_code_field = 'city_corporation_geo_code'
            name_field = 'city_corporation_name'
            
        elif level == '4':  # Upazila
            district_code = parent_codes.get('district')
            if not district_code:
                return JsonResponse({
                    'success': False,
                    'message': 'District code required for upazila'
                })
            entities = GeoUpazila.objects.filter(
                district_geo_code=district_code
            ).values('upazila_geo_code', 'upazila_name')
            geo_code_field = 'upazila_geo_code'
            name_field = 'upazila_name'
            
        elif level == '5':  # Municipality
            upazila_code = parent_codes.get('upazila')
            if not upazila_code:
                return JsonResponse({
                    'success': False,
                    'message': 'Upazila code required for municipality'
                })
            entities = GeoMunicipality.objects.filter(
                upazila_geo_code=upazila_code
            ).values('municipality_geo_code', 'municipality_name')
            geo_code_field = 'municipality_geo_code'
            name_field = 'municipality_name'
            
        elif level == '6':  # Union
            upazila_code = parent_codes.get('upazila')
            if not upazila_code:
                return JsonResponse({
                    'success': False,
                    'message': 'Upazila code required for union'
                })
            entities = GeoUnion.objects.filter(
                upazila_geo_code=upazila_code
            ).values('union_geo_code', 'union_name')
            geo_code_field = 'union_geo_code'
            name_field = 'union_name'
            
        elif level == '7':  # Mouza
            union_code = parent_codes.get('union')
            if not union_code:
                return JsonResponse({
                    'success': False,
                    'message': 'Union code required for mouza'
                })
            entities = GeoMauza.objects.filter(
                union_geo_code=union_code
            ).values('mauza_geo_code', 'mauza_name')
            geo_code_field = 'mauza_geo_code'
            name_field = 'mauza_name'
            
        elif level == '8':  # Village
            mouza_code = parent_codes.get('mouza')
            if not mouza_code:
                return JsonResponse({
                    'success': False,
                    'message': 'Mouza code required for village'
                })
            entities = GeoVillage.objects.filter(
                mauza_geo_code=mouza_code
            ).values('village_geo_code', 'village_name')
            geo_code_field = 'village_geo_code'
            name_field = 'village_name'
            
        else:
            return JsonResponse({
                'success': False,
                'message': 'Invalid level'
            })

        # Convert to list and sort alphabetically by name
        entities_list = list(entities)
        sorted_entities = sorted(
            entities_list,
            key=lambda x: x[name_field].lower() if x[name_field] else ''
        )

        # Extract existing geocodes
        existing_geocodes = [entity[geo_code_field] for entity in sorted_entities]

        # Generate new geocode based on alphabetical position
        insert_position = 0
        new_name_lower = new_name.lower()

        # Find where the new name should be inserted
        for i, entity in enumerate(sorted_entities):
            existing_name = entity[name_field] or ''
            if existing_name.lower() < new_name_lower:
                insert_position = i + 1
            else:
                break

        # Generate new geocode
        if not sorted_entities:
            # First entity
            suggested_geocode = generate_geocode_by_level(level, parent_codes, 1)
        elif insert_position == 0:
            # Insert at beginning
            first_geocode = existing_geocodes[0]
            suggested_geocode = get_previous_geocode(first_geocode, level, parent_codes)
        elif insert_position >= len(sorted_entities):
            # Insert at end
            last_geocode = existing_geocodes[-1]
            suggested_geocode = get_next_geocode(last_geocode, level, parent_codes)
        else:
            # Insert in middle
            prev_geocode = existing_geocodes[insert_position - 1]
            next_geocode = existing_geocodes[insert_position]
            
            # Try to find a gap
            between_geocode = get_geocode_between(prev_geocode, next_geocode, level, parent_codes)
            if between_geocode:
                suggested_geocode = between_geocode
            else:
                # No gap, increment from previous
                suggested_geocode = get_next_geocode(prev_geocode, level, parent_codes)

        return JsonResponse({
            'success': True,
            'suggested_geocode': suggested_geocode,
            'insert_position': insert_position
        })

    except Exception as e:
        return JsonResponse({
            'success': False,
            'message': str(e)
        })

def generate_geocode_by_level(level, parent_codes, sequence):
    """Generate geocode based on level and parent codes"""
    padded_sequence = str(sequence).zfill(2)
    
    if level == '1':  # Division
        return padded_sequence
    elif level == '2':  # District
        return f"{parent_codes.get('division', '')}{padded_sequence}"
    elif level == '3':  # City Corporation
        return f"{parent_codes.get('district', '')}{padded_sequence}"
    elif level == '4':  # Upazila
        return f"{parent_codes.get('district', '')}{padded_sequence}"
    elif level == '5':  # Municipality
        return f"{parent_codes.get('upazila', '')}{padded_sequence}"
    elif level == '6':  # Union
        return f"{parent_codes.get('upazila', '')}{padded_sequence}"
    elif level == '7':  # Mouza
        return f"{parent_codes.get('union', '')}{padded_sequence}"
    elif level == '8':  # Village
        return f"{parent_codes.get('mouza', '')}{padded_sequence}"
    else:
        return ''

def get_next_geocode(geocode, level, parent_codes):
    """Get next sequential geocode"""
    if not geocode:
        return generate_geocode_by_level(level, parent_codes, 1)
    
    # Extract sequence number (last 2 digits)
    sequence_length = 2
    sequence_start = len(geocode) - sequence_length
    
    parent_part = geocode[:sequence_start]
    current_sequence = int(geocode[sequence_start:])
    next_sequence = current_sequence + 1
    
    return f"{parent_part}{str(next_sequence).zfill(sequence_length)}"

def get_previous_geocode(geocode, level, parent_codes):
    """Get previous sequential geocode"""
    if not geocode:
        return generate_geocode_by_level(level, parent_codes, 1)
    
    sequence_length = 2
    sequence_start = len(geocode) - sequence_length
    
    parent_part = geocode[:sequence_start]
    current_sequence = int(geocode[sequence_start:])
    
    if current_sequence <= 1:
        return f"{parent_part}01"
    
    prev_sequence = current_sequence - 1
    return f"{parent_part}{str(prev_sequence).zfill(sequence_length)}"

def get_geocode_between(prev_geocode, next_geocode, level, parent_codes):
    """Find a geocode between two existing ones"""
    sequence_length = 2
    sequence_start = len(prev_geocode) - sequence_length
    
    parent_part = prev_geocode[:sequence_start]
    prev_seq = int(prev_geocode[sequence_start:])
    next_seq = int(next_geocode[sequence_start:])
    
    # Check if there's a gap
    if next_seq - prev_seq > 1:
        middle_seq = (prev_seq + next_seq) // 2
        return f"{parent_part}{str(middle_seq).zfill(sequence_length)}"
    
    return None


##### Add New Geocode

@api_view(["GET"])
@permission_classes([AllowAny])
def get_model_fields(request):
    """Get all fields for a specific model based on level"""
    level = request.GET.get('level')
    
    model_mapping = {
        '1': GeoDivision,
        '2': GeoDistrict,
        '3': GeoCityCorporation,
        '4': GeoUpazila,
        '5': GeoMunicipality,
        '6': GeoUnion,
        '7': GeoMauza,
        '8': GeoVillage,
    }
    
    print(f"Coreation Level is: {level}")
    
    model = model_mapping.get(level)
    if not model:
        return JsonResponse({'error': 'Invalid level'}, status=400)
    
    # Get all fields from the model
    fields = []
    for field in model._meta.fields:
        # Skip primary key and auto fields
        if field.primary_key or field.name in ['division_id', 'district_id', 'upazila_id', 
                                                'city_corporation_id', 'municipality_id', 
                                                'union_id', 'mauza_id', 'village_id']:
            continue
            
        field_info = {
            'name': field.name,
            'type': field.get_internal_type(),
            'required': not field.null and not field.blank,
            'max_length': getattr(field, 'max_length', None),
        }
        
        # Add choices if available
        if field.choices:
            field_info['choices'] = [{'value': choice[0], 'label': choice[1]} for choice in field.choices]
        
        fields.append(field_info)
    
    return JsonResponse({'fields': fields})


@api_view(["POST"])
@permission_classes([AllowAny])
def create_new_geocode(request):
    """Create a new geocode entry based on level"""
    try:
        data = json.loads(request.body)
        level = data.get('level')
        
        print(f"Creating new geocode for level: {level}")
        print(f"Received data: {data}")
        
        # Remove level from data as it's not a model field
        if 'level' in data:
            del data['level']
        
        # Model mapping with verbose names for better error messages
        model_mapping = {
            '1': {'model': GeoDivision, 'name': 'Division'},
            '2': {'model': GeoDistrict, 'name': 'District'},
            '3': {'model': GeoCityCorporation, 'name': 'City Corporation'},
            '4': {'model': GeoUpazila, 'name': 'Upazila'},
            '5': {'model': GeoMunicipality, 'name': 'Municipality'},
            '6': {'model': GeoUnion, 'name': 'Union'},
            '7': {'model': GeoMauza, 'name': 'Mauza'},
            '8': {'model': GeoVillage, 'name': 'Village'},
        }
        
        level_info = model_mapping.get(level)
        if not level_info:
            return JsonResponse({
                'success': False, 
                'message': f'Invalid level: {level}'
            }, status=400)
        
        model = level_info['model']
        model_name = level_info['name']
        
        # Validate required fields
        required_fields = []
        for field in model._meta.fields:
            if not field.null and not field.blank and not field.primary_key and not field.has_default():
                if field.name not in data or data[field.name] in [None, '']:
                    required_fields.append(field.name)
        
        if required_fields:
            return JsonResponse({
                'success': False,
                'message': f'Missing required fields: {", ".join(required_fields)}'
            }, status=400)
        
        # Create the object within a transaction
        with transaction.atomic():
            # Remove any fields that don't exist in the model
            valid_fields = [field.name for field in model._meta.fields]
            filtered_data = {k: v for k, v in data.items() if k in valid_fields}
            
            # Handle empty strings for nullable fields
            for field in model._meta.fields:
                if field.null and field.name in filtered_data and filtered_data[field.name] == '':
                    filtered_data[field.name] = None
                
                # Convert string numbers to appropriate types
                if isinstance(field, (models.IntegerField, models.SmallIntegerField, models.FloatField)):
                    if field.name in filtered_data and filtered_data[field.name] == '':
                        filtered_data[field.name] = None
                    elif field.name in filtered_data and filtered_data[field.name] is not None:
                        try:
                            if isinstance(field, (models.IntegerField, models.SmallIntegerField)):
                                filtered_data[field.name] = int(filtered_data[field.name])
                            elif isinstance(field, models.FloatField):
                                filtered_data[field.name] = float(filtered_data[field.name])
                        except (ValueError, TypeError):
                            filtered_data[field.name] = None
            
            print(f"Creating {model_name} with filtered data: {filtered_data}")
            obj = model.objects.create(**filtered_data)
            
        # Determine the geo_code field name based on model
        geo_code_field = None
        if hasattr(obj, 'division_geo_code'):
            geo_code_field = 'division_geo_code'
        elif hasattr(obj, 'district_geo_code'):
            geo_code_field = 'district_geo_code'
        elif hasattr(obj, 'city_corporation_geo_code'):
            geo_code_field = 'city_corporation_geo_code'
        elif hasattr(obj, 'upazila_geo_code'):
            geo_code_field = 'upazila_geo_code'
        elif hasattr(obj, 'municipality_geo_code'):
            geo_code_field = 'municipality_geo_code'
        elif hasattr(obj, 'union_geo_code'):
            geo_code_field = 'union_geo_code'
        elif hasattr(obj, 'mauza_geo_code'):
            geo_code_field = 'mauza_geo_code'
        elif hasattr(obj, 'village_geo_code'):
            geo_code_field = 'village_geo_code'
            
        return JsonResponse({
            'success': True,
            'message': f'{model_name} created successfully',
            'id': obj.pk,
            'geo_code': getattr(obj, geo_code_field, None) if geo_code_field else None,
            'name': str(obj)
        })
        
    except json.JSONDecodeError:
        return JsonResponse({
            'success': False, 
            'message': 'Invalid JSON data'
        }, status=400)
    except Exception as e:
        print(f"Error creating geocode: {str(e)}")
        import traceback
        traceback.print_exc()
        return JsonResponse({
            'success': False, 
            'message': str(e)
        }, status=500)



    
@api_view(["POST"])
@permission_classes([AllowAny])
def check_duplicate_geocode(request):
    """Check if a geocode already exists"""
    try:
        data = json.loads(request.body)
        level = data.get('level')
        geocode = data.get('geocode')
        parent_codes = data.get('parent_geo_codes', {})
        
        if not level or not geocode:
            return JsonResponse({
                'success': False,
                'message': 'Level and geocode are required'
            }, status=400)
        
        # Model mapping with geo code fields
        model_mapping = {
            '1': {'model': GeoDivision, 'field': 'division_geo_code'},
            '2': {'model': GeoDistrict, 'field': 'district_geo_code'},
            '3': {'model': GeoCityCorporation, 'field': 'city_corporation_geo_code'},
            '4': {'model': GeoUpazila, 'field': 'upazila_geo_code'},
            '5': {'model': GeoMunicipality, 'field': 'municipality_geo_code'},
            '6': {'model': GeoUnion, 'field': 'union_geo_code'},
            '7': {'model': GeoMauza, 'field': 'mauza_geo_code'},
            '8': {'model': GeoVillage, 'field': 'village_geo_code'},
        }
        
        level_info = model_mapping.get(level)
        if not level_info:
            return JsonResponse({
                'success': False,
                'message': 'Invalid level'
            }, status=400)
        
        model = level_info['model']
        field = level_info['field']
        
        # Check if geocode exists
        exists = model.objects.filter(**{field: geocode}).exists()
        
        return JsonResponse({
            'success': True,
            'exists': exists,
            'message': 'Geocode is available' if not exists else 'Geocode already exists'
        })
        
    except Exception as e:
        return JsonResponse({
            'success': False,
            'message': str(e)
        }, status=500)



@api_view(["POST"])
@permission_classes([AllowAny])
def suggest_geocode(request):
    """Suggest next geocode based on parent and level"""
    try:
        data = json.loads(request.body)
        level = data.get('level')
        parent_geo_codes = data.get('parent_geo_codes', {})
        
        model_mapping = {
            '1': (GeoDivision, 'division_geo_code', 2),
            '2': (GeoDistrict, 'district_geo_code', 4),
            '3': (GeoCityCorporation, 'city_corporation_geo_code', 6),
            '4': (GeoUpazila, 'upazila_geo_code', 8),
            '5': (GeoMunicipality, 'municipality_geo_code', 10),
            '6': (GeoUnion, 'union_geo_code', 13),
            '7': (GeoMauza, 'mauza_geo_code', 16),
            '8': (GeoVillage, 'village_geo_code', 19),
        }
        
        model, geo_code_field, length = model_mapping.get(level, (None, None, None))
        if not model:
            return JsonResponse({'success': False, 'message': 'Invalid level'})
        
        # Get parent prefix
        parent_prefix = ''
        if level == '1':
            parent_prefix = ''
        elif level == '2':
            parent_prefix = parent_geo_codes.get('division', '')
        elif level == '3':
            parent_prefix = parent_geo_codes.get('district', '')
        elif level == '4':
            parent_prefix = parent_geo_codes.get('district', '')
        elif level == '5':
            parent_prefix = parent_geo_codes.get('upazila', '')
        elif level == '6':
            parent_prefix = parent_geo_codes.get('upazila', '')
        elif level == '7':
            parent_prefix = parent_geo_codes.get('union', '')
        elif level == '8':
            parent_prefix = parent_geo_codes.get('mauza', '')
        
        # Find the maximum existing code under this parent
        filter_kwargs = {}
        if parent_prefix:
            filter_kwargs[f'{geo_code_field}__startswith'] = parent_prefix
        
        existing = model.objects.filter(**filter_kwargs).order_by(f'-{geo_code_field}').first()
        
        if existing:
            current_code = getattr(existing, geo_code_field)
            # Extract the last part and increment
            last_part = current_code[-2:] if level in ['1', '2', '3'] else current_code[-3:]
            try:
                next_num = int(last_part) + 1
                next_code = str(next_num).zfill(len(last_part))
                suggested_geocode = current_code[:-len(last_part)] + next_code
            except ValueError:
                suggested_geocode = current_code + '01'
        else:
            # First entry under this parent
            if parent_prefix:
                suggested_geocode = parent_prefix + ('01' if level in ['1', '2', '3'] else '001')
            else:
                suggested_geocode = '01' if level == '1' else '01'  # Adjust as needed
        
        return JsonResponse({
            'success': True,
            'suggested_geocode': suggested_geocode,
            'message': 'Geocode suggested successfully'
        })
        
    except Exception as e:
        return JsonResponse({'success': False, 'message': str(e)}, status=500)
    
    
    
@api_view(["POST"])
@permission_classes([AllowAny])
def show_existing_geocode_for_manual(request):
    """
    API endpoint to get existing list of items based on hierarchy.
    
    Expected request body:
    {
        "level": "1",  # 1-8 (Division, District, City Corporation, Upazila, Municipality, Union, Mauza, Village)
        "parent_geo_codes": {
            "division": "10",  # division_geo_code
            "district": "1010",  # district_geo_code
            "upazila": "101010",  # upazila_geo_code
            "union": "101010001",  # union_geo_code
            "mouza": "101010001001"  # mauza_geo_code
        }
    }
    """
    try:
        # Parse request body
        data = json.loads(request.body)
        level = data.get('level')
        parent_geo_codes = data.get('parent_geo_codes', {})
        
        if not level:
            return JsonResponse({
                'success': False,
                'message': 'Level is required'
            }, status=400)
        
        suggestions = []
        
        # Level 1: Division
        if level == '1':
            # Show existing divisions
            divisions = GeoDivision.objects.all().order_by('division_name')
            
            for division in divisions:
                suggestions.append({
                    'geocode': division.division_geo_code,
                    'name': division.division_name,
                })
        
        # Level 2: District
        elif level == '2':
            # Get parent division
            division_geo_code = parent_geo_codes.get('division')
            
            if not division_geo_code:
                return JsonResponse({
                    'success': False,
                    'message': 'Division is required for District level'
                }, status=400)
            
            # Show existing districts under the selected division
            districts = GeoDistrict.objects.filter(
                division_geo_code=division_geo_code
            ).order_by('district_name')
            
            for district in districts:
                suggestions.append({
                    'geocode': district.district_geo_code,
                    'name': district.district_name,
                })
        
        # Level 3: City Corporation
        elif level == '3':
            # Get parent district
            district_geo_code = parent_geo_codes.get('district')
            
            if not district_geo_code:
                return JsonResponse({
                    'success': False,
                    'message': 'District is required for City Corporation level'
                }, status=400)
            
            # Show existing city corporations under the selected district
            city_corporations = GeoCityCorporation.objects.filter(
                district_geo_code=district_geo_code
            ).order_by('city_corporation_name')
            
            for city_corp in city_corporations:
                suggestions.append({
                    'geocode': city_corp.city_corporation_geo_code,
                    'name': city_corp.city_corporation_name,
                })
        
        # Level 4: Upazila
        elif level == '4':
            # Get parent district
            district_geo_code = parent_geo_codes.get('district')
            
            if not district_geo_code:
                return JsonResponse({
                    'success': False,
                    'message': 'District is required for Upazila level'
                }, status=400)
            
            # Show existing upazilas under the selected district
            upazilas = GeoUpazila.objects.filter(
                district_geo_code=district_geo_code
            ).order_by('upazila_name')
            
            for upazila in upazilas:
                suggestions.append({
                    'geocode': upazila.upazila_geo_code,
                    'name': upazila.upazila_name
                })
        
        # Level 5: Municipality
        elif level == '5':
            # Get parent upazila
            upazila_geo_code = parent_geo_codes.get('upazila')
            
            if not upazila_geo_code:
                return JsonResponse({
                    'success': False,
                    'message': 'Upazila is required for Municipality level'
                }, status=400)
            
            # Show existing municipalities under the selected upazila
            municipalities = GeoMunicipality.objects.filter(
                upazila_geo_code=upazila_geo_code
            ).order_by('municipality_name')
            
            for municipality in municipalities:
                suggestions.append({
                    'geocode': municipality.municipality_geo_code,
                    'name': municipality.municipality_name,
                })
        
        # Level 6: Union
        elif level == '6':
            # Get parent upazila
            upazila_geo_code = parent_geo_codes.get('upazila')
            
            if not upazila_geo_code:
                return JsonResponse({
                    'success': False,
                    'message': 'Upazila is required for Union level'
                }, status=400)
            
            # Show existing unions under the selected upazila
            unions = GeoUnion.objects.filter(
                upazila_geo_code=upazila_geo_code
            ).order_by('union_name')
            
            for union in unions:
                suggestions.append({
                    'geocode': union.union_geo_code,
                    'name': union.union_name,
                })
        
        # Level 7: Mauza
        elif level == '7':
            # Get parent union
            union_geo_code = parent_geo_codes.get('union')
            
            if not union_geo_code:
                return JsonResponse({
                    'success': False,
                    'message': 'Union is required for Mauza level'
                }, status=400)
            
            # Show existing mauzas under the selected union
            mauzas = GeoMauza.objects.filter(
                union_geo_code=union_geo_code
            ).order_by('mauza_name')
            
            for mauza in mauzas:
                suggestions.append({
                    'geocode': mauza.mauza_geo_code,
                    'name': mauza.mauza_name,
                })
        
        # Level 8: Village
        elif level == '8':
            # Get parent mauza
            mauza_geo_code = parent_geo_codes.get('mouza')
            
            if not mauza_geo_code:
                return JsonResponse({
                    'success': False,
                    'message': 'Mauza is required for Village level'
                }, status=400)
            
            # Show existing villages under the selected mauza
            villages = GeoVillage.objects.filter(
                mauza_geo_code=mauza_geo_code
            ).order_by('village_name')
            
            for village in villages:
                suggestions.append({
                    'geocode': village.village_geo_code,
                    'name': village.village_name,
                })
        
        else:
            return JsonResponse({
                'success': False,
                'message': f'Invalid level: {level}'
            }, status=400)
        
        return JsonResponse({
            'success': True,
            'suggestions': suggestions,
            'message': f'Found {len(suggestions)} existing items',
            'count': len(suggestions)
        })
        
    except json.JSONDecodeError:
        return JsonResponse({
            'success': False,
            'message': 'Invalid JSON data'
        }, status=400)
    except Exception as e:
        logger.error(f"Error in show_existing_geocode_for_manual: {str(e)}")
        return JsonResponse({
            'success': False,
            'message': f'Server error: {str(e)}'
        }, status=500)
        
        

# Simple IP-Based Visitor Tracking

def get_client_ip(request):
    """
    Extract the real client IP address from request.
    Handles proxy headers (X-Forwarded-For).
    """
    x_forwarded_for = request.META.get("HTTP_X_FORWARDED_FOR")
    if x_forwarded_for:
        # Get the first IP in the chain (original client)
        ip = x_forwarded_for.split(",")[0].strip()
    else:
        ip = request.META.get("REMOTE_ADDR")
    return ip


def log_unique_visitor(request):
    """
    Log visitor based on IP address only.
    Only logs if this IP hasn't been seen today.
    Returns: (visitor_log, is_new_visitor_today)
    """
    
    ip_address = get_client_ip(request)
    today_start = timezone.now().replace(hour=0, minute=0, second=0, microsecond=0)
    
    # Check if this IP already visited today
    existing_visit = VisitorLog.objects.filter(
        ip_address=ip_address,
        login_time__gte=today_start
    ).first()
    
    if existing_visit:
        return existing_visit, False
    
    # New unique visitor for today
    visitor_log = VisitorLog.objects.create(ip_address=ip_address)
    return visitor_log, True


def get_visitor_summary():
    """
    Get quick summary of visitor activity - today, week, month, all time.
    """
      
    now = timezone.now()
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
    week_start = now - timedelta(days=7)
    month_start = now - timedelta(days=30)
    
    summary = {
        "today": VisitorLog.objects.filter(login_time__gte=today_start).count(),
        "this_week": VisitorLog.objects.filter(login_time__gte=week_start).count(),
        "this_month": VisitorLog.objects.filter(login_time__gte=month_start).count(),
        "all_time": VisitorLog.objects.count(),
        "unique_ips_all_time": VisitorLog.objects.values("ip_address").distinct().count(),
    }
    
    return summary


# Visitor Tracking API Endpoints

@api_view(["POST"])
@permission_classes([AllowAny])
def track_visit(request):
    """
    Track a unique visitor by IP address.
    Only counts once per IP per day.
    No authentication required.
    """
    visitor_log, is_new_today = log_unique_visitor(request)
    
    return Response(
        {
            "message": "Visit tracked" if is_new_today else "Already tracked today",
            "ip_address": visitor_log.ip_address,
            "visit_time": visitor_log.login_time,
            "is_new_visitor_today": is_new_today,
        },
        status=status.HTTP_201_CREATED if is_new_today else status.HTTP_200_OK,
    )


@api_view(["GET"])
@permission_classes([AllowAny])
def get_visitor_count(request):
    """
    Public endpoint to get visitor counts.
    Can be displayed on homepage footer.
    """
    summary = get_visitor_summary()
    
    return Response(
        {
            "visitors_today": summary["today"],
            "visitors_this_week": summary["this_week"],
            "visitors_this_month": summary["this_month"],
            "total_visits": summary["all_time"],
            "unique_visitors": summary["unique_ips_all_time"],
        },
        status=status.HTTP_200_OK,
    )