# app_api/middleware.py
from django.http import JsonResponse
from django.conf import settings
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework.exceptions import AuthenticationFailed
import jwt
from django.contrib.auth.models import User
from app_model.models import UserDetails  # Import your UserDetails model
import logging

# Set up logger
logger = logging.getLogger(__name__)

class JWTAuthenticationMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        jwt_auth = JWTAuthentication()
        try:
            user_auth_tuple = jwt_auth.authenticate(request)
            if user_auth_tuple is not None:
                request.user, request.auth = user_auth_tuple
                
                # Fetch user details from UserDetails model
                try:
                    user_details = UserDetails.objects.get(user=request.user)
                    # Extract role and category from user_details
                    request.user_role = user_details.user_role if user_details.user_role != "pending" else "regular"
                    request.user_category = user_details.user_category
                    request.user_details = user_details
                    
                    # Console print for user role
                    print(f"[JWTAuthenticationMiddleware] User: {request.user.username} | Role: {request.user_role} | Category: {request.user_category} | Status: {user_details.user_status}")
                    logger.info(f"User authenticated: {request.user.username}, Role: {request.user_role}, Category: {request.user_category}")
                    
                except UserDetails.DoesNotExist:
                    # Fallback for users without details
                    request.user_role = 'regular'
                    request.user_category = 'pending'
                    request.user_details = None
                    
                    print(f"[JWTAuthenticationMiddleware] WARNING: User {request.user.username} has no UserDetails record. Assigned default role: regular")
                    logger.warning(f"User {request.user.username} has no UserDetails record")
                    
        except AuthenticationFailed:
            print("[JWTAuthenticationMiddleware] Authentication failed for request")
            pass
        
        return self.get_response(request)

