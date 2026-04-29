from django.urls import path
from django.conf import settings
from django.conf.urls.static import static
from rest_framework import routers

from app_api.views import *

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
    TokenVerifyView,
)
##
urlpatterns = [
    path("", welcomePage, name="welcome"),
    path("api/test/", test_api, name="test_api"),
    
    # JWT Authentication Endpoints
    path("api/login/", MyTokenObtainPairView.as_view(), name="login"),
    path("api/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("api/token/verify/", TokenVerifyView.as_view(), name="token_verify"),
    # path('api/login/', login_view, name='login'),
    path("api/register/", register_view, name="register"),
    path("api/logout/", logout_view, name="logout"),
    # Password Reset
    path("api/password-reset/", password_reset_request, name="password_reset_request"),
    path("api/password-reset/confirm/", password_reset_confirm, name="password_reset_confirm"),
    
    # BGISP Pages Endponits
    path("api/get_member_organizations/", member_organizations_list),
    path("api/get_member_organizations/<int:pk>/", member_organization_detail),
    path("api/get_technical_committees/", technical_committees_list),
    path("api/get_executive_committees/", executive_committees_list),
    path("api/get_focal_persons/", focal_persons_list),
    path("api/get_gallery/", gallery_list),
    path("api/get_metadata/", metadata_list),
    path("api/get_metadata/<int:pk>/", metadata_detail),
    path('api/get_data_view/', get_data_view),
    path('api/download_data_file/<int:id>/', download_data_file),

    # Oranization Data Tab Endpoints
    path('api/get_member_organizations/<int:organization_id>/thematic-areas-data/', get_thematic_areas_with_data),
    path('api/get_member_organizations/<int:organization_id>/thematic-areas/<int:thematic_area_id>/data/', get_data_by_org_and_thematic_area),
    path('api/data/filtered/', get_filtered_data_view),

    # Organization Metadata Endpoints
    path('api/get_member_organizations/<int:organization_id>/thematic-areas-metadata/', get_thematic_areas_with_metadata),
    path('api/get_member_organizations/<int:organization_id>/thematic-area/<int:thematic_area_id>/metadata/',get_metadata_by_thematic_area_filter),
    path('api/get_metadata/<int:organization_id>/<int:thematic_area_id>/', get_metadata_by_org_and_thematic_area),
    
    # Data-viewer Endpoints
    path('api/data/view/', get_data_view, name='get_data_view'),
    path('api/data/type/<str:data_type>/', get_data_by_type_view, name='get_data_by_type'),
    path('api/data/download/<int:pk>/', download_data_file, name='download_data_file'),
    path('api/data/download/', download_multiple_files, name='download_multiple_files'),
    
    # Visitor Tracking Endpoints
    path("api/track-visit/", track_visit, name="track-visit"),
    path("api/visitor-count/", get_visitor_count, name="visitor-count"),

    # Geocode map sidebar Endpoints
    path("api/get-geocode-filter-content/", getGeocodeMapSidebarCategory, name="get-geocode-sidebar-filter-category"),
    path('api/layers/<str:layerName>/', showGeocodeSidebarMap, name='show_geocode_sidebar_map'),

    # Geoportal map sidebr Endpoints
    path("api/get-geoportal-map-content/", get_geoportal_map_content, name="geoportal-map-content"),
    path('api/show-geoportal-sidebar-map/', show_geoportal_sidebar_map, name='show-geoportal-sidebar-map'),

    # GIS Administrative Boundaries Endpoints
    path('api/get_divisions/', get_divisions, name='get_divisions'),
    path('api/get_districts/', get_districts, name='get_districts'),
    path('api/get_citycorporations/', get_citycorporations, name='get_citycorporations'),
    path('api/get_upazilas/', get_upazilas, name='get_upazilas'),
    path('api/get_unions/', get_unions, name='get_unions'),
    path('api/get_municipalities/', get_municipalities, name='get_municipalities'),
    path('api/get_mauzas/', get_mauzas, name='get_mauzas'),
    path('api/get_villages/', get_villages, name='get_villages'),
    
    path('api/get_all_citycorporations/', get_all_citycorporations),
    path('api/get_all_municipality_by_district/', get_all_municipality_by_district),
    
    # 
    path('api/divisions/add/', add_division, name='add_division'),
    path('api/divisions/get_data_for_edit/', get_division_for_edit, name='get_division_for_edit'),
    path('api/divisions/save_edit_changes/', save_division_edit_changes, name='save_division_edit_changes'),
    path('api/divisions/delete/', delete_division, name='delete_division'),
    
    # Tabular Geocode Endpoint
    path('api/divisions/', get_divisions_for_geocode),
    path('api/districts/', get_districts_for_geocode),
    path('api/city-corporations/', get_city_corporations_for_geocode),
    path('api/upazilas/', get_upazilas_for_geocode),
    path('api/upazilas-by-outer-city-corporation/', get_upazilas_outer_city_corporation_for_geocode),
    path('api/upazilas-by-city-corporation/', get_upazilas_by_city_corporation_for_geocode),
    path('api/municipalities/', get_municipalities_for_geocode),
    path('api/unions/', get_unions_for_geocode),
    path('api/unions-by-outer-municipality/', get_unions_outer_municipality_for_geocode),
    path('api/unions-by-municipality/', get_unions_by_municipality_for_geocode),
    path('api/mouzas/', get_mouzas_for_geocode),
    path('api/villages/', get_villages_for_geocode),
    
    # Correction Data endpoint
    path('api/correction-data/', correction_data, name='correction_data'),
    
    # Detail view endpoints
    path('api/details/<str:model_name>/<int:row_id>/', get_details_by_id, name='details_by_id'),
    path('api/edit/<str:model_name>/<int:row_id>/', get_edit_by_id, name='edit_by_id'),
    path('api/save-edit/<str:model_name>/<int:row_id>/', save_edit_by_id, name='save_edit_by_id'),
    path('api/delete/<str:model_name>/<int:row_id>/', delete_by_id, name='delete_by_id'),
    
    # Create Geocode endpoints
    path('api/suggest-geocode/', suggest_new_geocode, name='suggest_geocode'),
    path('api/model-fields/', get_model_fields, name='model_fields'),
    path('api/create-geocode/', create_new_geocode, name='create_geocode'),
    path('api/check-duplicate-geocode/', check_duplicate_geocode, name='check_duplicate_geocode'),
    # API endpoint for getting existing geocode list
    path('api/show-existing-geocode-for-manual/', show_existing_geocode_for_manual),


]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
