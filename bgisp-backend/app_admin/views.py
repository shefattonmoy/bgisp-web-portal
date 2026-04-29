import json
import os
import re
import traceback

import logging

logger = logging.getLogger(__name__)

from django.http import HttpResponse
from django.shortcuts import render, redirect
from django.contrib import messages
from django.contrib.auth import authenticate, logout, login as auth_login
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST
from django.core.cache import cache
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
from django.core.files.storage import default_storage
from django.core.files.base import ContentFile
from django.db import transaction

from app_model.models import *

@api_view(["POST"])
@permission_classes([AllowAny])
def registration_by_admin(request):
    try:
        # Extract data from request
        username = request.data.get('username', '').strip()
        email = request.data.get('email', '').strip().lower()
        phone = request.data.get('phone', '').strip()
        organization_id = request.data.get('organization_id')
        password = request.data.get('password', '')
        user_category = request.data.get('user_category', '').strip()
        user_role = request.data.get('user_role', '').strip()

        # Validate required fields
        if not all([username, email, phone, organization_id, password, user_category, user_role]):
            return Response(
                {"error": "All fields are required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Validate user_category
        valid_categories = ['BBS', 'External']
        if user_category not in valid_categories:
            return Response(
                {"error": "Invalid user category"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Validate user_role and map to database values
        valid_roles = ['Moderator', 'Focal Person']
        if user_role not in valid_roles:
            return Response(
                {"error": "Invalid user role"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Map user role to database values
        role_mapping = {
            'Focal Person': 'FP',
            'Moderator': 'MOD'
        }
        db_user_role = role_mapping.get(user_role)

        # Validate email format
        email_regex = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
        if not re.match(email_regex, email):
            return Response(
                {"error": "Invalid email format"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Validate phone number (basic validation)
        phone_regex = r'^\+?[0-9]{10,12}$'
        if not re.match(phone_regex, phone):
            return Response(
                {"error": "Invalid phone number format"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Check if organization exists
        try:
            organization = MemberOrganizations.objects.get(id=organization_id)
        except MemberOrganizations.DoesNotExist:
            return Response(
                {"error": "Invalid organization"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Check if username already exists
        if User.objects.filter(username=username).exists():
            return Response(
                {"error": "Username already exists"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Check if email already exists
        if User.objects.filter(email=email).exists():
            return Response(
                {"error": "Email already exists"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Use atomic transaction to ensure both objects are created or none
        with transaction.atomic():
            # Create User object (for authentication)
            user = User.objects.create_user(
                username=username,
                email=email,
                password=password
            )

            # Create UserDetails object with proper field mapping
            user_details = UserDetails.objects.create(
                user_name=username,
                mobile_no=phone,
                user=user,
                organization=organization,
                user_category=user_category,
                user_role=db_user_role,
                user_status="active",
                focal_person=None,
            )

        return Response(
            {
                "message": "Admin registration successful",
                "user_id": user.id,
                "user_details_id": user_details.id
            },
            status=status.HTTP_201_CREATED
        )

    except Exception as e:
        # Log the error for debugging
        logger.error(f"Registration error: {str(e)}")
        return Response(
            {"error": "Internal server error"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


# Get All Users for Admin
@api_view(["GET"])
@permission_classes([AllowAny])
def get_all_users(request):
    try:
        users = (
            User.objects.filter(is_superuser=False)
            .select_related("details")
            .prefetch_related("details__organization")
            .all()
        )

        users_data = []
        for user in users:
            try:
                user_details = user.details
                users_data.append(
                    {
                        "id": user.id,
                        "username": user.username,
                        "email": user.email,
                        "mobile_no": user_details.mobile_no if user_details else "",
                        "org_name": (
                            user_details.organization.org_name
                            if user_details and user_details.organization
                            else "N/A"
                        ),
                        "user_status": (
                            user_details.user_status if user_details else "pending"
                        ),
                        "user_category": (
                            user_details.user_category if user_details else "pending"
                        ),
                        "user_role": (
                            user_details.user_role if user_details else "pending"
                        ),
                        "organization_id": (
                            user_details.organization.id
                            if user_details and user_details.organization
                            else None
                        ),
                    }
                )
            except UserDetails.DoesNotExist:
                users_data.append(
                    {
                        "id": user.id,
                        "username": user.username,
                        "email": user.email,
                        "mobile_no": "",
                        "org_name": "N/A",
                        "user_status": "pending",
                        "user_category": "pending",
                        "user_role": "pending",
                        "organization_id": None,
                    }
                )

        return JsonResponse(users_data, safe=False, status=200)

    except Exception as e:
        logger.error(f"Error fetching users: {str(e)}")
        return JsonResponse(
            {"error": str(e), "message": "Failed to fetch users"}, status=500
        )


# Update User Status
@api_view(["PATCH"])
@permission_classes([AllowAny])
def update_user_status(request, user_id):
    try:
        user = User.objects.get(id=user_id)
        if user.is_superuser:
            return Response(
                {"error": "Cannot update status for superuser"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user_details = UserDetails.objects.get(user_id=user_id)
        new_status = request.data.get("user_status")

        if new_status not in ["active", "inactive"]:
            return Response(
                {"error": "Invalid status. Must be 'active' or 'inactive'"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user_details.user_status = new_status
        user_details.save()

        return Response(
            {
                "message": f"User status updated to {new_status} successfully",
                "user_status": new_status,
                "user_id": user_id,
            },
            status=status.HTTP_200_OK,
        )

    except User.DoesNotExist:
        return Response({"error": "User not found"}, status=status.HTTP_404_NOT_FOUND)
    except UserDetails.DoesNotExist:
        return Response(
            {"error": "User details not found"}, status=status.HTTP_404_NOT_FOUND
        )
    except Exception as e:
        logger.error(f"Error updating user status: {str(e)}")
        return Response(
            {"error": "Internal server error"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


# Update User Details
@api_view(["PATCH"])
@permission_classes([AllowAny])
def update_user_details(request, user_id):
    try:
        user_details = UserDetails.objects.get(user_id=user_id)
        user = User.objects.get(id=user_id)

        # Get update data
        user_category = request.data.get("user_category")
        user_role = request.data.get("user_role")
        mobile_no = request.data.get("mobile_no")
        organization_id = request.data.get("organization_id")

        # Update fields if provided
        if user_category:
            if user_category not in ["BBS", "External"]:
                return Response(
                    {"error": "Invalid user category"},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            user_details.user_category = user_category

        if user_role:
            # Map frontend role to database values
            role_mapping = {"Focal Person": "FP", "Moderator": "MOD"}
            if user_role in role_mapping:
                user_details.user_role = role_mapping[user_role]
            else:
                return Response(
                    {"error": "Invalid user role"}, status=status.HTTP_400_BAD_REQUEST
                )

        if mobile_no:
            # Validate phone number
            phone_regex = r"^\+?[0-9]{10,12}$"
            if not re.match(phone_regex, mobile_no):
                return Response(
                    {"error": "Invalid phone number format"},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            user_details.mobile_no = mobile_no

        if organization_id:
            try:
                organization = MemberOrganizations.objects.get(id=organization_id)
                user_details.organization = organization
            except MemberOrganizations.DoesNotExist:
                return Response(
                    {"error": "Organization not found"},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        user_details.save()

        return Response(
            {
                "message": "User details updated successfully",
                "updated_fields": {
                    "user_category": user_category,
                    "user_role": user_role,
                    "mobile_no": mobile_no,
                    "organization_id": organization_id,
                },
            },
            status=status.HTTP_200_OK,
        )

    except UserDetails.DoesNotExist:
        return Response({"error": "User not found"}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        logger.error(f"Error updating user details: {str(e)}")
        return Response(
            {"error": "Internal server error"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


# Delete User (from both auth_user and auth_user_details)
@api_view(["DELETE"])
@permission_classes([AllowAny])
def delete_user(request, user_id):
    try:
        # Ensure we're not deleting superusers
        user = User.objects.get(id=user_id)
        if user.is_superuser:
            return Response(
                {"error": "Cannot delete superuser accounts"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Get username for response before deletion
        username = user.username

        # Use atomic transaction to ensure both deletions succeed or fail together
        with transaction.atomic():
            # Delete from auth_user_details first (to maintain foreign key constraints)
            try:
                user_details = UserDetails.objects.get(user_id=user_id)
                user_details.delete()
            except UserDetails.DoesNotExist:
                # User details might not exist, which is okay
                pass

            # Delete from auth_user
            user.delete()

        logger.info(f"User {username} (ID: {user_id}) deleted successfully")

        return Response(
            {
                "message": f"User {username} deleted successfully",
                "deleted_user_id": user_id,
                "deleted_username": username,
            },
            status=status.HTTP_200_OK,
        )

    except User.DoesNotExist:
        return Response({"error": "User not found"}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        logger.error(f"Error deleting user {user_id}: {str(e)}")
        return Response(
            {"error": "Internal server error during deletion"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


# Get All Organzation


@api_view(["GET"])
@permission_classes([AllowAny])
def get_all_organization(request):
    try:
        organizations = (
            MemberOrganizations.objects.all()
            .values("id", "org_name")
            .order_by("org_name")
        )
        organizations_list = list(organizations)
        return JsonResponse(organizations_list, safe=False, status=200)

    except Exception as e:
        return JsonResponse(
            {"error": str(e), "message": "Failed to fetch organizations"}, status=500
        )


# Entry Organization View


@api_view(["POST"])
@permission_classes([AllowAny])
def add_organization(request):
    try:
        # Log the incoming request data for debugging
        logger.info(f"Request POST data: {dict(request.POST)}")
        logger.info(f"Request FILES: {dict(request.FILES)}")

        # Get data from request
        org_name = request.POST.get("org_name")
        org_name_bn = request.POST.get("org_name_bn")
        org_info = request.POST.get("org_info")
        org_info_bn = request.POST.get("org_info_bn")
        org_short = request.POST.get("org_short")
        org_short_bn = request.POST.get("org_short_bn")
        website_url = request.POST.get("website_url")
        image_file = request.FILES.get("image")

        logger.info(f"Organization name: {org_name}")
        logger.info(f"Image file received: {image_file}")

        # Validate required fields
        if not org_name:
            return Response(
                {"message": "Organization name (English) is required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Create organization instance
        organization = MemberOrganizations(
            org_name=org_name,
            org_name_bn=org_name_bn,
            org_info=org_info,
            org_info_bn=org_info_bn,
            org_short=org_short,
            org_short_bn=org_short_bn,
            website_url=website_url,
        )

        # Handle image upload
        if image_file:
            # Validate image file type
            allowed_types = ["image/jpeg", "image/png", "image/gif", "image/jpg"]
            if image_file.content_type not in allowed_types:
                return Response(
                    {
                        "message": "Invalid image format. Only JPG, PNG, and GIF are allowed."
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            # Validate image size
            if image_file.size > 10 * 1024 * 1024:
                return Response(
                    {"message": "Image size should not exceed 10 MB"},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            organization.image = image_file

        # Save the organization
        organization.save()
        logger.info(f"Organization saved successfully with ID: {organization.id}")

        # Prepare response data
        response_data = {
            "message": "Organization created successfully",
            "organization": {
                "id": organization.id,
                "org_name": organization.org_name,
                "org_name_bn": organization.org_name_bn,
                "org_short": organization.org_short,
                "org_short_bn": organization.org_short_bn,
                "website_url": organization.website_url,
                "image_url": organization.image.url if organization.image else None,
            },
        }

        return Response(response_data, status=status.HTTP_201_CREATED)

    except Exception as e:
        logger.error(f"Error creating organization: {str(e)}", exc_info=True)
        return Response(
            {"message": f"Error creating organization: {str(e)}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


# Entry Technical Committee View


@api_view(["POST"])
@permission_classes([AllowAny])
def add_technical_committee(request):
    try:
        # Log the incoming request data for debugging
        logger.info(f"Request POST data: {dict(request.POST)}")
        logger.info(f"Request FILES: {dict(request.FILES)}")

        # Get data from request
        designation = request.POST.get("designation")
        designation_bn = request.POST.get("designation_bn")
        committee_role = request.POST.get("committee_role")
        committee_role_bn = request.POST.get("committee_role_bn")
        organization_id = request.POST.get("organization")
        image_file = request.FILES.get("image")

        logger.info(f"Organization ID: {organization_id}")
        logger.info(f"Image file received: {image_file}")

        # Create technical committee instance
        tech_committee = TechCommittees(
            designation=designation,
            designation_bn=designation_bn,
            committee_role=committee_role,
            committee_role_bn=committee_role_bn,
        )

        # Handle organization
        if organization_id:
            try:
                organization = MemberOrganizations.objects.get(id=organization_id)
                tech_committee.organization = organization
                logger.info(f"Organization found: {organization.org_name}")
            except MemberOrganizations.DoesNotExist:
                return Response(
                    {"message": "Organization not found with the provided ID"},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            except ValueError:
                return Response(
                    {"message": "Invalid organization ID format"},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        # Handle image upload
        if image_file:
            # Validate image file type
            allowed_types = ["image/jpeg", "image/png", "image/gif", "image/jpg"]
            if image_file.content_type not in allowed_types:
                return Response(
                    {
                        "message": "Invalid image format. Only JPG, PNG, and GIF are allowed."
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            # Validate image size
            if image_file.size > 10 * 1024 * 1024:  # 10 MB limit
                return Response(
                    {"message": "Image size should not exceed 10 MB"},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            tech_committee.image = image_file

        # Save the technical committee member
        tech_committee.save()
        logger.info(
            f"Technical committee member saved successfully with ID: {tech_committee.id}"
        )

        # Prepare response data
        response_data = {
            "message": "Technical committee member created successfully",
            "committee_member": {
                "id": tech_committee.id,
                "designation": tech_committee.designation,
                "designation_bn": tech_committee.designation_bn,
                "committee_role": tech_committee.committee_role,
                "committee_role_bn": tech_committee.committee_role_bn,
                "organization_id": (
                    tech_committee.organization.id
                    if tech_committee.organization
                    else None
                ),
                "organization_name": (
                    tech_committee.organization.org_name
                    if tech_committee.organization
                    else None
                ),
                "image_url": tech_committee.image.url if tech_committee.image else None,
                "created_at": tech_committee.created_at.isoformat(),
            },
        }

        return Response(response_data, status=status.HTTP_201_CREATED)

    except Exception as e:
        logger.error(
            f"Error creating technical committee member: {str(e)}", exc_info=True
        )
        return Response(
            {"message": f"Error creating technical committee member: {str(e)}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


# Entry Executive Committee


@api_view(["POST"])
@permission_classes([AllowAny])
def add_executive_committee(request):
    try:
        # Log the incoming request data for debugging
        logger.info(f"Request POST data: {dict(request.POST)}")
        logger.info(f"Request FILES: {dict(request.FILES)}")

        # Get data from request
        designation = request.POST.get("designation")
        designation_bn = request.POST.get("designation_bn")
        committee_role = request.POST.get("committee_role")
        committee_role_bn = request.POST.get("committee_role_bn")
        organization_id = request.POST.get("organization")
        image_file = request.FILES.get("image")

        logger.info(f"Organization ID: {organization_id}")
        logger.info(f"Image file received: {image_file}")

        

        # Create executive committee instance
        exec_committee = ExecCommittees(
            designation=designation,
            designation_bn=designation_bn,
            committee_role=committee_role,
            committee_role_bn=committee_role_bn,
        )

        # Handle organization
        if organization_id:
            try:
                organization = MemberOrganizations.objects.get(id=organization_id)
                exec_committee.organization = organization
                logger.info(f"Organization found: {organization.org_name}")
            except MemberOrganizations.DoesNotExist:
                return Response(
                    {"message": "Organization not found with the provided ID"},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            except ValueError:
                return Response(
                    {"message": "Invalid organization ID format"},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        # Handle image upload
        if image_file:
            # Validate image file type
            allowed_types = ["image/jpeg", "image/png", "image/gif", "image/jpg"]
            if image_file.content_type not in allowed_types:
                return Response(
                    {
                        "message": "Invalid image format. Only JPG, PNG, and GIF are allowed."
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            # Validate image size
            if image_file.size > 10 * 1024 * 1024:  # 10 MB limit
                return Response(
                    {"message": "Image size should not exceed 10 MB"},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            exec_committee.image = image_file

        # Save the executive committee member
        exec_committee.save()
        logger.info(
            f"Executive committee member saved successfully with ID: {exec_committee.id}"
        )

        # Prepare response data
        response_data = {
            "message": "Executive committee member created successfully",
            "committee_member": {
                "id": exec_committee.id,
                "designation": exec_committee.designation,
                "designation_bn": exec_committee.designation_bn,
                "committee_role": exec_committee.committee_role,
                "committee_role_bn": exec_committee.committee_role_bn,
                "organization_id": (
                    exec_committee.organization.id
                    if exec_committee.organization
                    else None
                ),
                "organization_name": (
                    exec_committee.organization.org_name
                    if exec_committee.organization
                    else None
                ),
                "image_url": exec_committee.image.url if exec_committee.image else None,
                "created_at": exec_committee.created_at.isoformat(),
            },
        }

        return Response(response_data, status=status.HTTP_201_CREATED)

    except Exception as e:
        logger.error(
            f"Error creating executive committee member: {str(e)}", exc_info=True
        )
        return Response(
            {"message": f"Error creating executive committee member: {str(e)}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


# Entry Focal Person


@api_view(["POST"])
@permission_classes([AllowAny])
def add_focal_person(request):
    try:
        # Log the incoming request data for debugging
        logger.info(f"Request POST data: {dict(request.POST)}")
        logger.info(f"Request FILES: {dict(request.FILES)}")

        # Get data from request
        name = request.POST.get("name")
        name_bn = request.POST.get("name_bn")
        designation = request.POST.get("designation")
        designation_bn = request.POST.get("designation_bn")
        phone = request.POST.get("phone")
        email = request.POST.get("email")
        organization_id = request.POST.get("organization")
        image_file = request.FILES.get("image")

        logger.info(f"Focal person name: {name}")
        logger.info(f"Phone: {phone}")
        logger.info(f"Email: {email}")
        logger.info(f"Organization ID: {organization_id}")
        logger.info(f"Image file received: {image_file}")

        # Validate required fields
        if not name:
            return Response(
                {"message": "Name (English) is required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Validate email format if provided
        if email:
            email_regex = r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
            if not re.match(email_regex, email):
                return Response(
                    {"message": "Invalid email format"},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        # Validate phone number 
        if phone:
            # Remove any whitespace
            phone = phone.strip()
            
            # Check if it contains only digits
            if not phone.isdigit():
                return Response(
                    {"message": "Phone number must contain only digits"},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            
            # Check length
            if len(phone) != 11:
                return Response(
                    {"message": "Phone number must be 11 digits"},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        # Create focal person instance
        focal_person = FocalPersons(
            name=name,
            name_bn=name_bn,
            designation=designation,
            designation_bn=designation_bn,
            phone=phone, 
            email=email,
        )

        # Handle organization
        if organization_id:
            try:
                organization = MemberOrganizations.objects.get(id=organization_id)
                focal_person.organization = organization
                logger.info(f"Organization found: {organization.org_name}")
            except MemberOrganizations.DoesNotExist:
                return Response(
                    {"message": "Organization not found with the provided ID"},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            except ValueError:
                return Response(
                    {"message": "Invalid organization ID format"},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        # Handle image upload
        if image_file:
            # Validate image file type
            allowed_types = ["image/jpeg", "image/png", "image/gif", "image/jpg"]
            if image_file.content_type not in allowed_types:
                return Response(
                    {
                        "message": "Invalid image format. Only JPG, JPEG, PNG, and GIF are allowed."
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            # Validate image size
            if image_file.size > 10 * 1024 * 1024:  # 10 MB limit
                return Response(
                    {"message": "Image size should not exceed 10 MB"},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            focal_person.image = image_file

        # Save the focal person
        focal_person.save()
        logger.info(f"Focal person saved successfully with ID: {focal_person.id}")

        # Prepare response data
        response_data = {
            "message": "Focal person created successfully",
            "focal_person": {
                "id": focal_person.id,
                "name": focal_person.name,
                "name_bn": focal_person.name_bn,
                "designation": focal_person.designation,
                "designation_bn": focal_person.designation_bn,
                "phone": focal_person.phone,  # Return as string
                "email": focal_person.email,
                "organization_id": (
                    focal_person.organization.id if focal_person.organization else None
                ),
                "organization_name": (
                    focal_person.organization.org_name
                    if focal_person.organization
                    else None
                ),
                "image_url": focal_person.image.url if focal_person.image else None,
                "created_at": focal_person.created_at.isoformat(),
            },
        }

        return Response(response_data, status=status.HTTP_201_CREATED)

    except Exception as e:
        logger.error(f"Error creating focal person: {str(e)}", exc_info=True)
        return Response(
            {"message": f"Error creating focal person: {str(e)}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


@api_view(["POST"])
@permission_classes([AllowAny])
def add_gallery(request):
    try:
        # Log the incoming request data for debugging
        logger.info(f"Request POST data: {dict(request.POST)}")
        logger.info(f"Request FILES: {dict(request.FILES)}")

        # Get data from request
        title = request.POST.get("title")
        title_bn = request.POST.get("title_bn")
        short_details = request.POST.get("short_details")
        short_details_bn = request.POST.get("short_details_bn")
        image = request.FILES.get("image")

        logger.info(f"Title: {title}")
        logger.info(f"Image file received: {image}")

        # Validate required fields
        if not title:
            return Response(
                {"message": "Title (English) is required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Create gallery instance
        gallery = Gallery(
            title=title,
            title_bn=title_bn,
            short_details=short_details,
            short_details_bn=short_details_bn,
        )

        # Handle image upload
        if image:
            # Validate image file type
            allowed_types = [
                "image/jpeg",
                "image/png",
                "image/gif",
                "image/jpg",
                "image/webp",
                "image/svg",
            ]
            if image.content_type not in allowed_types:
                return Response(
                    {
                        "message": "Invalid image format. Only JPG, PNG, GIF, WEBP, and SVG are allowed."
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            # Validate image size
            if image.size > 10 * 1024 * 1024:  # 10 MB limit
                return Response(
                    {"message": "Image size should not exceed 10 MB"},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            gallery.image = image

        # Save the gallery item
        gallery.save()
        logger.info(f"Gallery item saved successfully with ID: {gallery.id}")

        # Prepare response data
        response_data = {
            "message": "Gallery item created successfully",
            "gallery": {
                "id": gallery.id,
                "title": gallery.title,
                "title_bn": gallery.title_bn,
                "short_details": gallery.short_details,
                "short_details_bn": gallery.short_details_bn,
                "image": gallery.image.url if gallery.image else None,
                "created_at": gallery.created_at.isoformat(),
            },
        }

        return Response(response_data, status=status.HTTP_201_CREATED)

    except Exception as e:
        logger.error(f"Error creating gallery item: {str(e)}", exc_info=True)
        return Response(
            {"message": f"Error creating gallery item: {str(e)}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )




# Optional: Add basic validation for user role
VALID_ROLES = ["admin", "editor", "viewer", "pending"]


@api_view(["POST"])
@permission_classes([AllowAny])
def add_metadata(request):
    try:
        data = request.data

        # Validate required fields
        required_fields = ["title", "abstract", "quality_and_extend", "completeness", "submitted_by"]
        for field in required_fields:
            if field not in data or not data[field]:
                return Response(
                    {"success": False, "message": f"Missing required field: {field}"},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        # Validate user_role if provided
        user_role = data.get("user_role", "pending")
        if user_role not in VALID_ROLES:
            user_role = "pending"

        # Create new metadata record
        metadata = Metadata.objects.create(
            title=data.get("title"),
            abstract=data.get("abstract"),
            quality_and_extend=data.get("quality_and_extend", ""),
            completeness=data.get("completeness", ""),
            dataset_history=data.get("dataset_history", ""),
            production_purpose=data.get("production_purpose", ""),
            process_description=data.get("process_description", ""),
            dataset_type=data.get("dataset_type", ""),
            dataset_language=data.get("dataset_language", ""),
            additional_information=data.get("additional_information", ""),
            created_by=data.get("submitted_by"),
        )

        return Response(
            {
                "success": True,
                "message": "Metadata created successfully",
                "id": metadata.id,
            },
            status=status.HTTP_201_CREATED,
        )

    except Exception as e:
        return Response(
            {"success": False, "message": f"Error creating metadata: {str(e)}"},
            status=status.HTTP_400_BAD_REQUEST,
        )




@api_view(["POST"])
@permission_classes([AllowAny])
def add_data_storage(request):
    """
    API view to create entry data with file uploads
    """
    try:
        # Log the incoming request data for debugging
        logger.info(f"Request POST data: {dict(request.POST)}")
        logger.info(f"Request FILES keys: {list(request.FILES.keys())}")
        logger.info(f"Number of files uploaded: {len(request.FILES.getlist('files'))}")
        
        # Debug authentication information
        logger.info(f"Request user: {request.user}")
        logger.info(f"Is authenticated: {request.user.is_authenticated}")
        logger.info(f"User ID: {request.user.id if request.user.is_authenticated else 'No user'}")
        logger.info(f"Session key: {request.session.session_key}")
        logger.info(f"Auth header: {request.META.get('HTTP_AUTHORIZATION')}")
        logger.info(f"Cookie header: {request.META.get('HTTP_COOKIE')}")

        # Get data from request
        title = request.POST.get("title")
        short_description = request.POST.get("short_description", "")
        contributor = request.POST.get("contributor", "")
        organization_id = request.POST.get("organization_id")
        data_type = request.POST.get("data_type", "")
        file_quantity = request.POST.get("file_quantity", "single")
        
        # Get files (supports multiple files)
        uploaded_files = request.FILES.getlist('files')
        
        logger.info(f"Title: {title}")
        logger.info(f"Contributor: {contributor}")
        logger.info(f"Organization ID: {organization_id}")
        logger.info(f"Data Type: {data_type}")
        logger.info(f"File Quantity: {file_quantity}")
        logger.info(f"Number of files received: {len(uploaded_files)}")
        
        # Log each file details
        for idx, file in enumerate(uploaded_files):
            logger.info(f"File {idx + 1}: {file.name}, Size: {file.size}, Type: {file.content_type}")

        # Validate required fields
        if not title:
            return Response(
                {"message": "Title is required"},
                status=status.HTTP_400_BAD_REQUEST,
            )
        
        # Validate data_type
        valid_data_types = ['raster', 'tabular', 'document', 'shape', 'image']
        if data_type and data_type not in valid_data_types:
            return Response(
                {"message": f"Invalid data type. Must be one of: {', '.join(valid_data_types)}"},
                status=status.HTTP_400_BAD_REQUEST,
            )
        
        # Get organization if provided
        organization = None
        if organization_id:
            try:
                organization = MemberOrganizations.objects.get(id=organization_id)
                logger.info(f"Organization found: {organization.org_name}")
            except MemberOrganizations.DoesNotExist:
                return Response(
                    {"message": f"Organization with id {organization_id} does not exist"},
                    status=status.HTTP_404_NOT_FOUND,
                )
        
        # Validate file uploads
        if not uploaded_files:
            return Response(
                {"message": "At least one file is required"},
                status=status.HTTP_400_BAD_REQUEST,
            )
        
        # Validate file sizes (max 50MB per file)
        for file in uploaded_files:
            if file.size > 50 * 1024 * 1024:  # 50 MB limit
                return Response(
                    {"message": f"File {file.name} size should not exceed 50 MB"},
                    status=status.HTTP_400_BAD_REQUEST,
                )
        
        # Get user information (created_by) - Try multiple methods
        created_by = 'anonymous'
        
        # Method 1: Check if user is authenticated
        if request.user and request.user.is_authenticated:
            created_by = request.user.username
            if hasattr(request.user, 'get_full_name') and request.user.get_full_name():
                created_by = request.user.get_full_name()
            logger.info(f"Method 1 - User from request.user: {created_by}")
        
        # Method 2: Try to get from session
        elif request.session and request.session.session_key:
            # Try to get user from session
            try:
                user_id = request.session.get('_auth_user_id')
                if user_id:
                    user = User.objects.get(id=user_id)
                    created_by = user.username
                    logger.info(f"Method 2 - User from session: {created_by}")
            except Exception as e:
                logger.warning(f"Could not get user from session: {e}")
        
        # Method 3: Try to get from request headers (for token authentication)
        auth_header = request.META.get('HTTP_AUTHORIZATION', '')
        if auth_header.startswith('Bearer '):
            # This is for token authentication
            # You would need to decode the token here if using JWT
            logger.info(f"Auth header found: Bearer token present")
            # For now, set a flag
            created_by = 'authenticated_user'
        
        logger.info(f"Final created_by value: {created_by}")
        
        # Create data storage entries for each file
        created_entries = []
        
        for file in uploaded_files:
            # Create new DataStorage instance
            data_storage = DataStorage(
                title=title,
                short_description=short_description,
                contributor=contributor,
                organization=organization,
                data_type=data_type,
                created_by=created_by,
                updated_by=created_by
            )
            
            # Handle file upload - this will trigger get_data_storage_path
            if file:
                data_storage.data_storage_url = file
            
            # Save the data storage item
            data_storage.save()
            logger.info(f"Data storage item saved successfully with ID: {data_storage.id}, File: {file.name}, Created by: {created_by}")
            
            # Get file URL and path
            data_storage_url = None
            file_path = None
            if data_storage.data_storage_url and data_storage.data_storage_url.name:
                data_storage_url = data_storage.data_storage_url.url
                file_path = data_storage.data_storage_url.name
            
            created_entries.append({
                "id": data_storage.id,
                "title": data_storage.title,
                "short_description": data_storage.short_description,
                "contributor": data_storage.contributor,
                "organization": {
                    "id": organization.id,
                    "name": organization.org_name
                } if organization else None,
                "data_type": data_storage.data_type,
                "file_name": file.name,
                "file_url": data_storage_url,
                "file_path": file_path,
                "file_size": file.size,
                "created_at": data_storage.created_at,
                "created_by": data_storage.created_by,
            })
        
        # Prepare response data
        response_data = {
            "message": f"Successfully created {len(created_entries)} data entry(ies)",
            "total_entries": len(created_entries),
            "file_quantity": file_quantity,
            "data": created_entries if len(created_entries) > 1 else created_entries[0],
            "created_by": created_by
        }
        
        return Response(response_data, status=status.HTTP_201_CREATED)
        
    except Exception as e:
        logger.error(f"Error creating entry data: {str(e)}", exc_info=True)
        return Response(
            {"message": f"Error creating entry data: {str(e)}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )
        
           


@api_view(["GET"])
def dashboard_counts(request):
    """
    API endpoint to get counts for dashboard cards
    """
    try:
        # Get counts from respective models using your actual model names
        member_org_count = MemberOrganizations.objects.count()
        tech_committee_count = TechCommittees.objects.count()
        exec_committee_count = ExecCommittees.objects.count()
        focal_persons_count = FocalPersons.objects.count()

        # Prepare response data with your actual frontend routes
        data = {
            "member_organizations": {
                "title": "Member Organizations",
                "count": member_org_count,
                "redirect_url": "/organization",
                "api_endpoint": "/api/get_member_organizations/",
                "color": "linear-gradient(135deg, #4b6cb7 0%, #182848 100%)",
                "icon": "bi-building",
            },
            "technical_committee": {
                "title": "Technical Committee",
                "count": tech_committee_count,
                "redirect_url": "/technical-committee",
                "api_endpoint": "/api/get_technical_committees/",
                "color": "linear-gradient(135deg, #2ebf91 0%, #8360c3 100%)",
                "icon": "bi-gear",
            },
            "executive_committee": {
                "title": "Executive Committee",
                "count": exec_committee_count,
                "redirect_url": "/executive-committee", 
                "api_endpoint": "/api/get_executive_committees/",
                "color": "linear-gradient(135deg, #ff7e5f 0%, #feb47b 100%)",
                "icon": "bi-person-badge",
            },
            "focal_persons": {
                "title": "Focal Persons",
                "count": focal_persons_count,
                "redirect_url": "/focal-persons", 
                "api_endpoint": "/api/get_focal_persons/",
                "color": "linear-gradient(135deg, #ff5858 0%, #f09819 100%)",
                "icon": "bi-person-lines-fill",
            },
        }

        return Response(data)

    except Exception as e:
        return Response({"error": str(e)}, status=500)
    
    

# Get all map layers

@api_view(['GET'])
@permission_classes([AllowAny])
def get_map_layers(request):
    try:
        layers = GeocodeMapLayer.objects.all().order_by('-created_at')
        
        layers_data = []
        for layer in layers:
            layers_data.append({
                'id': layer.id,
                'layer_id': layer.layer_id,
                'layer_group': layer.layer_group,
                'layer_display_name': layer.layer_display_name,
                'layer_url': layer.layer_url,
                'created_at': layer.created_at,
                'created_by': layer.created_by,
                'updated_at': layer.updated_at,
                'updated_by': layer.updated_by
            })
        
        return JsonResponse(layers_data, safe=False, status=200)
    
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

# Create new map layer
# @require_http_methods(["POST"])
@api_view(['POST'])
@permission_classes([AllowAny])
def create_map_layer(request):
    try:
        data = json.loads(request.body)
        
        # Get user from session or request (you need to implement this based on your auth system)
        current_user = request.user.username if request.user.is_authenticated else "system"
        
        # Create new map layer
        layer = GeocodeMapLayer.objects.create(
            layer_id=data.get('layer_id', ''),
            layer_group=data.get('layer_group', ''),
            layer_display_name=data.get('layer_display_name', ''),
            layer_url=data.get('layer_url', ''),
            created_by=current_user,
            updated_by=current_user
        )
        
        return JsonResponse({
            'message': 'Map layer created successfully',
            'id': layer.id,
            'layer_id': layer.layer_id
        }, status=201)
    
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON format'}, status=400)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

# Update existing map layer
@api_view(['PUT'])
@permission_classes([AllowAny])
def update_map_layer(request, layer_id):
    try:
        data = json.loads(request.body)
        
        # Get user from session or request
        current_user = request.user.username if request.user.is_authenticated else "system"
        
        # Get the layer to update
        try:
            layer = GeocodeMapLayer.objects.get(id=layer_id)
        except GeocodeMapLayer.DoesNotExist:
            return JsonResponse({'error': 'Map layer not found'}, status=404)
        
        # Update fields
        layer.layer_id = data.get('layer_id', layer.layer_id)
        layer.layer_group = data.get('layer_group', layer.layer_group)
        layer.layer_display_name = data.get('layer_display_name', layer.layer_display_name)
        layer.layer_url = data.get('layer_url', layer.layer_url)
        layer.updated_by = current_user
        
        layer.save()
        
        return JsonResponse({
            'message': 'Map layer updated successfully',
            'id': layer.id,
            'layer_id': layer.layer_id
        }, status=200)
    
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON format'}, status=400)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

# Delete map layer
@api_view(['DELETE'])
@permission_classes([AllowAny])
def delete_map_layer(request, layer_id):
    try:
        # Get the layer to delete
        try:
            layer = GeocodeMapLayer.objects.get(id=layer_id)
        except GeocodeMapLayer.DoesNotExist:
            return JsonResponse({'error': 'Map layer not found'}, status=404)
        
        layer.delete()
        
        return JsonResponse({
            'message': 'Map layer deleted successfully',
            'id': layer_id
        }, status=200)
    
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

# Get single map layer (optional, for edit form)

@api_view(['GET'])
@permission_classes([AllowAny])
def get_single_map_layer(request, layer_id):
    try:
        layer = GeocodeMapLayer.objects.get(id=layer_id)
        
        layer_data = {
            'id': layer.id,
            'layer_id': layer.layer_id,
            'layer_group': layer.layer_group,
            'layer_display_name': layer.layer_display_name,
            'layer_url': layer.layer_url,
            'created_at': layer.created_at,
            'created_by': layer.created_by,
            'updated_at': layer.updated_at,
            'updated_by': layer.updated_by
        }
        
        return JsonResponse(layer_data, status=200)
    
    except GeocodeMapLayer.DoesNotExist:
        return JsonResponse({'error': 'Map layer not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


