from rest_framework import serializers
from app_model.models import Division, District, CityCorporation, Upazila, Municipality, Union, Mauza, Village

class DivisionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Division
        fields = ('DivisionId', 'DivisionCode', 'DivisionGeoCode', 'DivisionNewGeoCode',
                  'DivisionName', 'DivisionNameBn', 'DivisionNameNew', 'DivisionNameNewBn',
                  'SortingOrder', 'IsActive', 'UpdateDate', 'UpdateBy', 'Remark')

class DistrictSerializer(serializers.ModelSerializer):
    class Meta:
        model = District
        fields = ('DistrictId', 'DivisionId', 'DivisionGeoCode',
                  'DistrictCode', 'DistrictGeoCode', 'DistrictNewGeoCode',
                  'DistrictName', 'DistrictNameBn', 'DistrictNameNew', 'DistrictNameNewBn',
                  'SortingOrder', 'IsActive', 'UpdateDate', 'UpdateBy', 'Remark')

class CityCorporationSerializer(serializers.ModelSerializer):
    class Meta:
        model = CityCorporation
        fields = ('CityCorporationId', 'DistrictId', 'DistrictGeoCode',
                  'CityCorporationCode', 'CityCorporationGeoCode', 'CityCorporationNewGeoCode',
                  'CityCorporationName', 'CityCorporationNameBn', 'CityCorporationNewName', 'CityCorporationNewNameBn',
                  'SortingOrder', 'IsActive', 'UpdateDate', 'UpdateBy', 'Remark')

class UpazilaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Upazila
        fields = ('UpazilaId', 'DistrictId', 'DistrictGeoCode',
                  'UpazilaCode', 'UpazilaGeoCode', 'UpazilaNewGeoCode',
                  'UpazilaName', 'UpazilaNameBn', 'UpazilaNewName', 'UpazilaNewNameBn',
                  'IsCityCorporation', 'CityCorporationId', 'CityCorporationGeoCode',
                  'SortingOrder', 'IsActive', 'UpdateDate', 'UpdateBy', 'Remark')

class MunicipalitySerializer(serializers.ModelSerializer):
    class Meta:
        model = Municipality
        fields = ('MunicipalityId', 'UpazilaId', 'UpazilaGeoCode',
                  'MunicipalityCode', 'MunicipalityGeoCode', 'MunicipalityNewGeoCode',
                  'MunicipalityName', 'MunicipalityNameBn', 'MunicipalityNewName', 'MunicipalityNewNameBn',
                  'SortingOrder', 'IsActive', 'UpdateDate', 'UpdateBy', 'Remark')

class UnionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Union
        fields = ('UnionId', 'UpazilaId', 'UpazilaGeoCode',
                  'UnionCode', 'UnionGeoCode', 'UnionNewGeoCode',
                  'UnionName', 'UnionNameBn', 'UnionNewName', 'UnionNewNameBn',
                  'IsMunicipality', 'MunicipalityId', 'MunicipalityGeoCode',
                  'SortingOrder', 'IsActive', 'UpdateDate', 'UpdateBy', 'Remark')

class MauzaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Mauza
        fields = ('MauzaId', 'UnionId', 'UnionGeoCode',
                  'MauzaCode', 'MauzaGeoCode', 'MauzaNewGeoCode',
                  'MauzaName', 'MauzaNameBn', 'MauzaNewName', 'MauzaNewNameBn',
                  'SortingOrder', 'IsActive', 'UpdateDate', 'UpdateBy', 'Remark')

class VillageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Village
        fields = ('VillageId', 'MauzaId', 'MauzaGeoCode',
                  'VillageCode', 'VillageGeoCode', 'VillageNewGeoCode',
                  'VillageName', 'VillageNameBn', 'VillageNewName', 'VillageNewNameBn',
                  'SortingOrder', 'IsActive', 'UpdateDate', 'UpdateBy', 'Remark')
        


        
class DistrictByDivisionGeoCodeSerializer(DistrictSerializer):
    DivisionCode = serializers.SerializerMethodField()
    
    def get_DivisionCode(self, obj):
        request = self.context.get('request')
        if request:
            return request.query_params.get('division_geo_code')
        return None
    
    class Meta:
        model = District
        fields = ('DivisionCode', 'DistrictCode', 'DistrictGeoCode', 'DistrictName')

        