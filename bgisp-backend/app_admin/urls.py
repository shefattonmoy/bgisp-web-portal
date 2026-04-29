from django.urls import path
from django.conf import settings
from django.conf.urls.static import static
from rest_framework import routers

from app_admin.views import *


from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
    TokenVerifyView
)

##
urlpatterns = [
    # Administrative
    path("registration_by_admin/", registration_by_admin),
    
    # Navbar Pages Entry
    path("entry_organization/", add_organization),
    path("get_all_organization/", get_all_organization),
    path("entry_technical_committee/", add_technical_committee),
    path("entry_executive_committee/", add_executive_committee),
    path("entry_focal_person/", add_focal_person),
    path("entry_gallery/", add_gallery),
    path("entry_metadata/", add_metadata),
    path("entry_data/", add_data_storage),
    path("dashboard/counts/", dashboard_counts),

    # User Management endpoints
    path("get_all_users/", get_all_users),
    path("update_user_status/<int:user_id>/", update_user_status),
    path("update_user_details/<int:user_id>/", update_user_details),
    path("delete_user/<int:user_id>/", delete_user),
    
    # Map Layer List URLs
    path('map_layer_list/', get_map_layers, name='get_map_layers'),
    path('map_layer_list/create/', create_map_layer, name='create_map_layer'),
    path('map_layer_list/<int:layer_id>/', get_single_map_layer, name='get_single_map_layer'),
    path('map_layer_list/<int:layer_id>/update/', update_map_layer, name='update_map_layer'),
    path('map_layer_list/<int:layer_id>/delete/', delete_map_layer, name='delete_map_layer'),
]
 
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)