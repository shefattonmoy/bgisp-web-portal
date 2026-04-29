from django.urls import path, include
from .views import * 
from rest_framework.routers import DefaultRouter
from rest_framework.authtoken.views import obtain_auth_token

from rest_framework.permissions import IsAuthenticated
from rest_framework.authentication import TokenAuthentication


router = DefaultRouter()
router.register('division', DivisionViewset, basename='division')
router.register('district', DistrictViewset, basename='district')
router.register('city_corporation', CityCorporationViewset, basename='city_corporation')
router.register('upazila', UpazilaViewset, basename='upazila')
router.register('municipality', MunicipalityViewset, basename='municipality')
router.register('union', UnionViewset, basename='union')
router.register('mauza', MauzaViewset, basename='mauza')
router.register('village', VillageViewset, basename='village')
router.register('get_district_by_division_geo_code', GetDistrictByDivisionGeoCodeViewset, basename='get_district_by_division_geo_code')

#urlpatterns = router.urls


urlpatterns = [
    path('api-token-auth/', obtain_auth_token, name='api_token_auth'),  # Token auth endpoint
    path('', include(router.urls)),
]