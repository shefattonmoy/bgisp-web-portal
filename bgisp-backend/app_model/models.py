import os
import uuid
from django.contrib.auth.models import User
from django.db import models
from django.db.models import Max
from uuid import uuid4

# Create your models here.
# ############### ############### :: Admin Lookup Models :: ################ ###############


class ThematicArea(models.Model):
    id = models.AutoField(primary_key=True)
    thematic_area_name = models.CharField(max_length=50, null=True, blank=True)
    thematic_area_name_bn = models.CharField(max_length=50, null=True, blank=True)
    
    is_active = models.BooleanField(default=True)
    comments = models.CharField(max_length=100, null=True, blank=True)
    sorting_order = models.IntegerField(null=True, blank=True)

    def __str__(self):
        return self.thematic_area_name or ''

    class Meta:
        db_table = 'lkp_thematic_area'



class Division(models.Model):
    DivisionId = models.AutoField(primary_key=True, db_column='division_id', verbose_name="Division Id")
    
    DivisionCode = models.CharField(max_length=2, db_column='division_code', verbose_name="Division Code")
    DivisionGeoCode = models.CharField(max_length=2, db_column='division_geo_code', verbose_name="Division Geo Code")
    DivisionNewGeoCode = models.CharField(max_length=2, db_column='division_new_geo_code', verbose_name="Division New Geo Code")
    
    DivisionName = models.CharField(max_length=100, db_column='division_name', verbose_name="Division Name")
    DivisionNameBn = models.CharField(max_length=100, null=True, blank=True, db_column='division_name_bn', verbose_name="Division Name Bn")
    DivisionNameNew = models.CharField(max_length=100, null=True, blank=True, db_column='division_name_new', verbose_name="Division Name New")
    DivisionNameNewBn = models.CharField(max_length=100, null=True, blank=True, db_column='division_name_new_bn', verbose_name="Division Name New Bn")
    
	# Common fields
    SortingOrder = models.IntegerField(null=True, blank=True, db_column='sorting_order', verbose_name="Sorting Order")
    IsActive = models.BooleanField(default=True, db_column='is_active', verbose_name="Is Active")
    UpdateDate = models.DateField(null=True, blank=True, db_column='update_date', verbose_name="Update Date")
    UpdateBy = models.CharField(max_length=10, null=True, blank=True, db_column='update_by', verbose_name="Update By")
    Remark = models.CharField(max_length=255, null=True, blank=True, db_column='remark', verbose_name="Remark")

    def __str__(self) -> str:
        return self.DivisionName or ''

    class Meta:
        db_table = 'lkp_divisions'
        verbose_name = 'Division'
        verbose_name_plural = 'Divisions'
		
		
class District(models.Model):
    DistrictId = models.AutoField(primary_key=True, db_column='district_id', verbose_name="District Id")
    DivisionId = models.IntegerField(null=True, blank=True, db_column='division_id', verbose_name="Division Id")
    DivisionGeoCode = models.CharField(max_length=2, db_column='division_geo_code', verbose_name="Division Geo Code")
    
    DistrictCode = models.CharField(max_length=2, db_column='district_code', verbose_name="District Code")
    DistrictGeoCode = models.CharField(max_length=4, db_column='district_geo_code', verbose_name="District Geo Code")
    DistrictNewGeoCode = models.CharField(max_length=4, db_column='district_new_geo_code', verbose_name="District New Geo Code")
    
    DistrictName = models.CharField(max_length=100, db_column='district_name', verbose_name="District Name")
    DistrictNameBn = models.CharField(max_length=100, null=True, blank=True, db_column='district_name_bn', verbose_name="District Name Bn")
    DistrictNameNew = models.CharField(max_length=100, null=True, blank=True, db_column='district_name_new', verbose_name="District Name New")
    DistrictNameNewBn = models.CharField(max_length=100, null=True, blank=True, db_column='district_name_new_bn', verbose_name="District Name New Bn")

	# Common fields
    SortingOrder = models.IntegerField(null=True, blank=True, db_column='sorting_order', verbose_name="Sorting Order")
    IsActive = models.BooleanField(default=True, db_column='is_active', verbose_name="Is Active")
    UpdateDate = models.DateField(null=True, blank=True, db_column='update_date', verbose_name="Update Date")
    UpdateBy = models.CharField(max_length=10, null=True, blank=True, db_column='update_by', verbose_name="Update By")
    Remark = models.CharField(max_length=255, null=True, blank=True, db_column='remark', verbose_name="Remark")

    def __str__(self) -> str:
        return self.DistrictName or ''

    class Meta:
        db_table = 'lkp_districts'
        verbose_name = 'District'
        verbose_name_plural = 'Districts'
		
		
class CityCorporation(models.Model):
    CityCorporationId = models.AutoField(primary_key=True, db_column='city_corporation_id', verbose_name="City Corporation Id")
    DistrictId = models.IntegerField(null=True, blank=True, db_column='district_id', verbose_name="District Id")
    DistrictGeoCode = models.CharField(max_length=4, db_column='district_geo_code', verbose_name="District Geo Code")
    
    CityCorporationCode = models.CharField(max_length=2, db_column='city_corporation_code', verbose_name="City Corporation Code")
    CityCorporationGeoCode = models.CharField(max_length=6, db_column='city_corporation_geo_code', verbose_name="City Corporation Geo Code")
    CityCorporationNewGeoCode = models.CharField(max_length=6, db_column='city_corporation_new_geo_code', verbose_name="City Corporation New Geo Code")
    
    CityCorporationName = models.CharField(max_length=100, db_column='city_corporation_name', verbose_name="City Corporation Name")
    CityCorporationNameBn = models.CharField(max_length=100, null=True, blank=True, db_column='city_corporation_name_bn', verbose_name="City Corporation Name Bn")
    CityCorporationNewName = models.CharField(max_length=100, null=True, blank=True, db_column='city_corporation_new_name', verbose_name="City Corporation New Name")
    CityCorporationNewNameBn = models.CharField(max_length=100, null=True, blank=True, db_column='city_corporation_new_name_bn', verbose_name="City Corporation New Name Bn")
	
	# Common fields
    SortingOrder = models.IntegerField(null=True, blank=True, db_column='sorting_order', verbose_name="Sorting Order")
    IsActive = models.BooleanField(default=True, db_column='is_active', verbose_name="Is Active")
    UpdateDate = models.DateField(null=True, blank=True, db_column='update_date', verbose_name="Update Date")
    UpdateBy = models.CharField(max_length=10, null=True, blank=True, db_column='update_by', verbose_name="Update By")
    Remark = models.CharField(max_length=255, null=True, blank=True, db_column='remark', verbose_name="Remark")

    def __str__(self) -> str:
        return self.CityCorporationName or ''

    class Meta:
        db_table = 'lkp_city_corporations'
        verbose_name = 'City Corporation'
        verbose_name_plural = 'City Corporations'
		
		
class Upazila(models.Model):
    UpazilaId = models.AutoField(primary_key=True, db_column='upazila_id', verbose_name="Upazila Id")
    DistrictId = models.IntegerField(null=True, blank=True, db_column='district_id', verbose_name="District Id")
    DistrictGeoCode = models.CharField(max_length=4, db_column='district_geo_code', verbose_name="District Geo Code")
    
    UpazilaCode = models.CharField(max_length=2, db_column='upazila_thana_code', verbose_name="Upazila Code")
    UpazilaGeoCode = models.CharField(max_length=8, db_column='upazila_thana_geo_code', verbose_name="Upazila Geo Code")
    UpazilaNewGeoCode = models.CharField(max_length=8, db_column='upazila_thana_new_geo_code', verbose_name="Upazila New Geo Code")
    
    UpazilaName = models.CharField(max_length=100, db_column='upazila_thana_name', verbose_name="Upazila Name")
    UpazilaNameBn = models.CharField(max_length=100, null=True, blank=True, db_column='upazila_thana_name_bn', verbose_name="Upazila Name Bn")
    UpazilaNewName = models.CharField(max_length=100, null=True, blank=True, db_column='upazila_thana_new_name', verbose_name="Upazila New Name")
    UpazilaNewNameBn = models.CharField(max_length=100, null=True, blank=True, db_column='upazila_thana_new_name_bn', verbose_name="Upazila New Name Bn")
    
    IsCityCorporation = models.BooleanField(default=False, db_column='is_city_corporation', verbose_name="Is City Corporation")
    CityCorporationId = models.IntegerField(null=True, blank=True, db_column='city_corporation_id', verbose_name="City Corporation Id")
    CityCorporationGeoCode = models.CharField(null=True, blank=True, max_length=6, db_column='city_corporation_geo_code', verbose_name="City Corporation Geo Code")

    # Common fields
    SortingOrder = models.IntegerField(null=True, blank=True, db_column='sorting_order', verbose_name="Sorting Order")
    IsActive = models.BooleanField(default=True, db_column='is_active', verbose_name="Is Active")
    UpdateDate = models.DateField(null=True, blank=True, db_column='update_date', verbose_name="Update Date")
    UpdateBy = models.CharField(max_length=10, null=True, blank=True, db_column='update_by', verbose_name="Update By")
    Remark = models.CharField(max_length=255, null=True, blank=True, db_column='remark', verbose_name="Remark")

    def __str__(self) -> str:
        return self.UpazilaName or ''

    class Meta:
        db_table = 'lkp_upazilas'
        verbose_name = 'Upazila'
        verbose_name_plural = 'Upazilas'
		
		
class Municipality(models.Model):
    MunicipalityId = models.AutoField(primary_key=True, db_column='municipality_id', verbose_name="Municipality Id")
    UpazilaId = models.IntegerField(null=True, blank=True, db_column='upazila_id', verbose_name="Upazila Id")
    UpazilaGeoCode = models.CharField(max_length=8, db_column='upazila_thana_geo_code', verbose_name="Upazila Geo Code")
    
    MunicipalityCode = models.CharField(max_length=2, db_column='municipality_code', verbose_name="Municipality Code")
    MunicipalityGeoCode = models.CharField(max_length=10, db_column='municipality_geo_code', verbose_name="Municipality Geo Code")
    MunicipalityNewGeoCode = models.CharField(max_length=10, db_column='municipality_new_geo_code', verbose_name="Municipality New Geo Code")
    
    MunicipalityName = models.CharField(max_length=100, db_column='municipality_name', verbose_name="Municipality Name")
    MunicipalityNameBn = models.CharField(max_length=100, null=True, blank=True, db_column='municipality_name_bn', verbose_name="Municipality Name Bn")
    MunicipalityNewName = models.CharField(max_length=100, null=True, blank=True, db_column='municipality_new_name', verbose_name="Municipality New Name")
    MunicipalityNewNameBn = models.CharField(max_length=100, null=True, blank=True, db_column='municipality_new_name_bn', verbose_name="Municipality New Name Bn")

    # Common fields
    SortingOrder = models.IntegerField(null=True, blank=True, db_column='sorting_order', verbose_name="Sorting Order")
    IsActive = models.BooleanField(default=True, db_column='is_active', verbose_name="Is Active")
    UpdateDate = models.DateField(null=True, blank=True, db_column='update_date', verbose_name="Update Date")
    UpdateBy = models.CharField(max_length=10, null=True, blank=True, db_column='update_by', verbose_name="Update By")
    Remark = models.CharField(max_length=255, null=True, blank=True, db_column='remark', verbose_name="Remark")

    def __str__(self) -> str:
        return self.MunicipalityName or ''

    class Meta:
        db_table = 'lkp_municipalities'
        verbose_name = 'Municipality'
        verbose_name_plural = 'Municipalities'
		
		
class Union(models.Model):
    UnionId = models.AutoField(primary_key=True, db_column='union_id', verbose_name="Union Id")
    UpazilaId = models.IntegerField(null=True, blank=True, db_column='upazila_id', verbose_name="Upazila Id")
    UpazilaGeoCode = models.CharField(max_length=8, db_column='upazila_thana_geo_code', verbose_name="Upazila Geo Code")
    
    UnionCode = models.CharField(max_length=3, db_column='union_ward_code', verbose_name="Union Code")
    UnionGeoCode = models.CharField(max_length=13, db_column='union_ward_geo_code', verbose_name="Union Geo Code")
    UnionNewGeoCode = models.CharField(max_length=13, db_column='union_ward_new_geo_code', verbose_name="Union New Geo Code")
    
    UnionName = models.CharField(max_length=100, db_column='union_ward_name', verbose_name="Union Name")
    UnionNameBn = models.CharField(max_length=100, null=True, blank=True, db_column='union_ward_name_bn', verbose_name="Union Name Bn")
    UnionNewName = models.CharField(max_length=100, null=True, blank=True, db_column='union_ward_new_name', verbose_name="Union New Name")
    UnionNewNameBn = models.CharField(max_length=100, null=True, blank=True, db_column='union_ward_new_name_bn', verbose_name="Union New Name Bn")
    
    IsMunicipality = models.BooleanField(default=False, db_column='is_municipality', verbose_name="Is Municipality")
    MunicipalityId = models.IntegerField(null=True, blank=True, db_column='municipality_id', verbose_name="Municipality Id")
    MunicipalityGeoCode = models.CharField(null=True, blank=True, max_length=10, db_column='municipality_geo_code', verbose_name="Municipality Geo Code")

    # Common fields
    SortingOrder = models.IntegerField(null=True, blank=True, db_column='sorting_order', verbose_name="Sorting Order")
    IsActive = models.BooleanField(default=True, db_column='is_active', verbose_name="Is Active")
    UpdateDate = models.DateField(null=True, blank=True, db_column='update_date', verbose_name="Update Date")
    UpdateBy = models.CharField(max_length=10, null=True, blank=True, db_column='update_by', verbose_name="Update By")
    Remark = models.CharField(max_length=255, null=True, blank=True, db_column='remark', verbose_name="Remark")

    def __str__(self) -> str:
        return self.UnionName or ''

    class Meta:
        db_table = 'lkp_unions'
        verbose_name = 'Union'
        verbose_name_plural = 'Unions'
		
		
class Mauza(models.Model):
    MauzaId = models.AutoField(primary_key=True, db_column='mauza_id', verbose_name="Mauza Id")
    UnionId = models.IntegerField(null=True, blank=True, db_column='union_id', verbose_name="Union Id")
    UnionGeoCode = models.CharField(max_length=13, db_column='union_ward_geo_code', verbose_name="Union Geo Code")
    
    MauzaCode = models.CharField(max_length=3, db_column='mauza_code', verbose_name="Mauza Code")
    MauzaGeoCode = models.CharField(max_length=16, db_column='mauza_geo_code', verbose_name="Mauza Geo Code")
    MauzaNewGeoCode = models.CharField(max_length=16, db_column='mauza_new_geo_code', verbose_name="Mauza New Geo Code")
    
    MauzaName = models.CharField(max_length=100, db_column='mauza_name', verbose_name="Mauza Name")
    MauzaNameBn = models.CharField(max_length=100, null=True, blank=True, db_column='mauza_name_bn', verbose_name="Mauza Name Bn")
    MauzaNewName = models.CharField(max_length=100, null=True, blank=True, db_column='mauza_new_name', verbose_name="Mauza New Name")
    MauzaNewNameBn = models.CharField(max_length=100, null=True, blank=True, db_column='mauza_new_name_bn', verbose_name="Mauza New Name Bn")

    # Common fields
    SortingOrder = models.IntegerField(null=True, blank=True, db_column='sorting_order', verbose_name="Sorting Order")
    IsActive = models.BooleanField(default=True, db_column='is_active', verbose_name="Is Active")
    UpdateDate = models.DateField(null=True, blank=True, db_column='update_date', verbose_name="Update Date")
    UpdateBy = models.CharField(max_length=10, null=True, blank=True, db_column='update_by', verbose_name="Update By")
    Remark = models.CharField(max_length=255, null=True, blank=True, db_column='remark', verbose_name="Remark")

    def __str__(self) -> str:
        return self.MauzaName or ''

    class Meta:
        db_table = 'lkp_mauzas'
        verbose_name = 'Mauza'
        verbose_name_plural = 'Mauzas'
				
		
class Village(models.Model):
    VillageId = models.AutoField(primary_key=True, db_column='village_id', verbose_name="Village Id")
    MauzaId = models.IntegerField(null=True, blank=True, db_column='mauza_id', verbose_name="Mauza Id")
    MauzaGeoCode = models.CharField(max_length=16, db_column='mauza_geo_code', verbose_name="Mauza Geo Code")
    
    VillageCode = models.CharField(max_length=3, db_column='village_code', verbose_name="Village Code")
    VillageGeoCode = models.CharField(max_length=19, db_column='village_geo_code', verbose_name="Village Geo Code")
    VillageNewGeoCode = models.CharField(max_length=19, db_column='village_new_geo_code', verbose_name="Village New Geo Code")
    
    VillageName = models.CharField(max_length=100, db_column='village_name', verbose_name="Village Name")
    VillageNameBn = models.CharField(max_length=100, null=True, blank=True, db_column='village_name_bn', verbose_name="Village Name Bn")
    VillageNewName = models.CharField(max_length=100, null=True, blank=True, db_column='village_new_name', verbose_name="Village New Name")
    VillageNewNameBn = models.CharField(max_length=100, null=True, blank=True, db_column='village_new_name_bn', verbose_name="Village New Name Bn")

    # Common fields
    SortingOrder = models.IntegerField(null=True, blank=True, db_column='sorting_order', verbose_name="Sorting Order")
    IsActive = models.BooleanField(default=True, db_column='is_active', verbose_name="Is Active")
    UpdateDate = models.DateField(null=True, blank=True, db_column='update_date', verbose_name="Update Date")
    UpdateBy = models.CharField(max_length=10, null=True, blank=True, db_column='update_by', verbose_name="Update By")
    Remark = models.CharField(max_length=255, null=True, blank=True, db_column='remark', verbose_name="Remark")

    def __str__(self) -> str:
        return self.VillageName or ''

    class Meta:
        db_table = 'lkp_villages'
        verbose_name = 'Village'
        verbose_name_plural = 'Villages' 
        
 
################ ############### :: End Admin Lookup Models :: ################ ###############


def get_member_organization_image_path(instance, filename):
    unique_id = uuid.uuid4().hex[:10]
    # Get the file extension from the original filename
    extension = filename.split(".")[-1]
    # Create the new filename with the unique ID
    new_filename = f"{unique_id}.{extension}"

    return os.path.join("organization_logos", new_filename)


class MemberOrganizations(models.Model):
    id = models.AutoField(primary_key=True)
    org_name = models.CharField(max_length=250, null=True, blank=True)
    org_name_bn = models.CharField(max_length=250, null=True, blank=True)
    org_info = models.CharField(max_length=900, null=True, blank=True)
    org_info_bn = models.CharField(max_length=900, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    org_short = models.CharField(max_length=50, null=True, blank=True)
    org_short_bn = models.CharField(max_length=50, null=True, blank=True)
    image = models.FileField(upload_to=get_member_organization_image_path, blank=True, null=True)
    website_url = models.CharField(max_length=250, null=True, blank=True)

    def __str__(self) -> str:
        return self.org_name

    class Meta:
        db_table = "tbl_member_organization"


def get_focal_persons_image_path(instance, filename):
    unique_id = uuid.uuid4().hex[:10]
    # Get the file extension from the original filename
    extension = filename.split(".")[-1]
    # Create the new filename with the unique ID
    new_filename = f"{unique_id}.{extension}"

    return os.path.join("focal_persons", new_filename)


class FocalPersons(models.Model):
    id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=250, null=True, blank=True)
    name_bn = models.CharField(max_length=250, null=True, blank=True)
    designation = models.CharField(max_length=100, null=True, blank=True)
    designation_bn = models.CharField(max_length=100, null=True, blank=True)
    phone = models.CharField(max_length=11, null=True, blank=True)
    email = models.CharField(max_length=50, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    image = models.FileField(
        upload_to=get_focal_persons_image_path, blank=True, null=True
    )
    # FK --
    organization = models.ForeignKey(
        MemberOrganizations,
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="focal_persons",
    )

    def __str__(self) -> str:
        return self.name

    class Meta:
        db_table = "tbl_focal_persons"


class UserDetails(models.Model):
    id = models.AutoField(primary_key=True)
    user_name = models.CharField(max_length=50)
    user_category = models.CharField(max_length=50, default="pending", null=True, blank=True)
    user_role = models.CharField(max_length=100, default="pending", null=True, blank=True)
    user_status = models.CharField(max_length=50, default="pending", null=True, blank=True)
    mobile_no = models.CharField(max_length=12, null=True, blank=True)
    # FK --
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="details")
    organization = models.ForeignKey(MemberOrganizations, on_delete=models.PROTECT, null=True, blank=True, related_name="details")
    focal_person = models.ForeignKey(FocalPersons, on_delete=models.PROTECT, null=True, blank=True, related_name="details")

    def __str__(self) -> str:
        return self.user_name

    class Meta:
        db_table = "auth_user_details"


def get_tech_committees_image_path(instance, filename):
    unique_id = uuid.uuid4().hex[:10]
    # Get the file extension from the original filename
    extension = filename.split(".")[-1]
    # Create the new filename with the unique ID
    new_filename = f"{unique_id}.{extension}"

    return os.path.join("technical_committees_member", new_filename)


class TechCommittees(models.Model):
    id = models.AutoField(primary_key=True)
    designation = models.CharField(max_length=100, null=True, blank=True)
    designation_bn = models.CharField(max_length=100, null=True, blank=True)
    committee_role = models.CharField(max_length=50, null=True, blank=True)
    committee_role_bn = models.CharField(max_length=50, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    image = models.FileField(
        upload_to=get_tech_committees_image_path, blank=True, null=True
    )
    # FK --
    organization = models.ForeignKey(MemberOrganizations, on_delete=models.PROTECT, null=True,blank=True, related_name="tech_committees")

    def __str__(self) -> str:
        return self.member_name

    class Meta:
        db_table = "tbl_technical_committee"


def get_exec_committees_image_path(instance, filename):
    unique_id = uuid.uuid4().hex[:10]
    # Get the file extension from the original filename
    extension = filename.split(".")[-1]
    # Create the new filename with the unique ID
    new_filename = f"{unique_id}.{extension}"

    return os.path.join("executive_committees_member", new_filename)


class ExecCommittees(models.Model):
    id = models.AutoField(primary_key=True)
    designation = models.CharField(max_length=100, null=True, blank=True)
    designation_bn = models.CharField(max_length=100, null=True, blank=True)
    committee_role = models.CharField(max_length=50, null=True, blank=True)
    committee_role_bn = models.CharField(max_length=50, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    image = models.FileField(
        upload_to=get_exec_committees_image_path, blank=True, null=True
    )
    # FK --
    organization = models.ForeignKey(
        MemberOrganizations,
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="exec_committees",
    )

    def __str__(self) -> str:
        return self.member_name

    class Meta:
        db_table = "tbl_executive_committee"


def get_gallery_image_path(instance, filename):
    unique_id = uuid.uuid4().hex[:10]
    # Get the file extension from the original filename
    extension = filename.split(".")[-1]
    # Create the new filename with the unique ID
    new_filename = f"{unique_id}.{extension}"

    return os.path.join("gallery", new_filename)


class Gallery(models.Model):
    id = models.AutoField(primary_key=True)
    title = models.CharField(max_length=50, null=True, blank=True)
    title_bn = models.CharField(max_length=50, null=True, blank=True)
    short_details = models.CharField(max_length=100, null=True, blank=True)
    short_details_bn = models.CharField(max_length=100, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    image = models.FileField(upload_to=get_gallery_image_path, blank=True, null=True)

    def __str__(self) -> str:
        return self.title

    class Meta:
        db_table = "tbl_gallery"


# Metadata Model

class Metadata(models.Model):
    id = models.AutoField(primary_key=True)
    contributor = models.CharField(max_length=100, null=True, blank=True)
    title = models.CharField(max_length=200, null=True, blank=True)
    abstract = models.TextField(null=True, blank=True)
    quality_and_extend = models.TextField(null=True, blank=True)
    completeness = models.TextField(null=True, blank=True)
    dataset_history = models.TextField(null=True, blank=True)
    production_purpose = models.TextField(null=True, blank=True)
    process_description = models.TextField(null=True, blank=True)
    dataset_type = models.CharField(max_length=100, null=True, blank=True)
    dataset_language = models.CharField(max_length=50, null=True, blank=True)
    additional_information = models.TextField(null=True, blank=True)
    organization = models.ForeignKey(MemberOrganizations, on_delete=models.PROTECT, null=True, blank=True, related_name="metadata_contributor")
    thematic_area = models.ForeignKey(ThematicArea, on_delete=models.PROTECT, null=True, blank=True, related_name="metadata_thematic_area")

    created_at = models.DateTimeField(auto_now_add=True, null=True, blank=True)
    created_by = models.CharField(max_length=20, null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True, null=True, blank=True)
    updated_by = models.CharField(max_length=20, null=True, blank=True)

    def __str__(self) -> str:
        return self.title or f"Metadata #{self.id}"

    class Meta:
        db_table = "tbl_metadata"


def get_data_storage_path(instance, filename):
    unique_id = uuid.uuid4().hex[:10]
    # Get the file extension from the original filename
    extension = filename.split(".")[-1]
    # Create the new filename with the unique ID
    new_filename = f"{unique_id}.{extension}"

    return os.path.join("data_viewer", new_filename)


class DataStorage(models.Model):
    id = models.AutoField(primary_key=True)
    contributor = models.CharField(max_length=100, null=True, blank=True)
    title = models.CharField(max_length=100, null=True, blank=True)
    short_description = models.CharField(max_length=200, null=True, blank=True)
    data_type = models.CharField(max_length=100, null=True, blank=True)
    data_storage_url = models.FileField(upload_to=get_data_storage_path, blank=True, null=True)
    organization = models.ForeignKey(MemberOrganizations, on_delete=models.PROTECT, null=True, blank=True, related_name="data_storage_contributor")
    thematic_area = models.ForeignKey(ThematicArea, on_delete=models.PROTECT, null=True, blank=True, related_name="data_storage_thematic_area")

    created_at = models.DateTimeField(auto_now_add=True, null=True, blank=True)
    created_by = models.CharField(max_length=20, null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True, null=True, blank=True)
    updated_by = models.CharField(max_length=20, null=True, blank=True)

    def __str__(self) -> str:
        return self.title or f"DataStorage #{self.id}"

    class Meta:
        db_table = "tbl_data_storage"


class GeocodeMapLayer(models.Model):
    id = models.AutoField(primary_key=True)
    layer_id = models.CharField(max_length=100, null=True, blank=True)
    layer_group = models.CharField(max_length=100, null=True, blank=True)
    layer_display_name = models.CharField(max_length=100, null=True, blank=True)
    layer_url = models.CharField(max_length=1000, null=True, blank=True)
    IsGeoCodeLayer = models.BooleanField(default=True, db_column='is_geo_code_layer', verbose_name="Is Geo-Code Layer")
    SortingOrder = models.IntegerField(null=True, blank=True, db_column='sorting_order', verbose_name="Sorting Order")

    created_at = models.DateTimeField(auto_now_add=True, null=True, blank=True)
    created_by = models.CharField(max_length=20, null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True, null=True, blank=True)
    updated_by = models.CharField(max_length=20, null=True, blank=True)

    def __str__(self) -> str:
        return self.layer_id or f"Metadata #{self.id}"

    class Meta:
        db_table = "tbl_geocode_map_layer"
             

class GeoportalMapLayer(models.Model):
    id = models.AutoField(primary_key=True)
    category_id = models.CharField(max_length=100, null=True, blank=True)
    main_category = models.CharField(max_length=100, null=True, blank=True)
    sub_category = models.CharField(max_length=100, null=True, blank=True)
    category_display_name = models.CharField(max_length=100, null=True, blank=True)
    category_url = models.CharField(max_length=1000, null=True, blank=True)
    table_name = models.CharField(max_length=100, null=True, blank=True)
    is_geo_code_layer = models.BooleanField(default=False, db_column='is_geo_code_layer', verbose_name="Is Geo-Code Layer")
    sorting_order = models.IntegerField(null=True, blank=True, db_column='sorting_order', verbose_name="Sorting Order")

    created_at = models.DateTimeField(auto_now_add=True, null=True, blank=True)
    created_by = models.CharField(max_length=20, null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True, null=True, blank=True)
    updated_by = models.CharField(max_length=20, null=True, blank=True)

    def __str__(self) -> str:
        return self.category_id or f"Metadata #{self.id}"

    class Meta:
        db_table = "tbl_geoportal_map_layer" 


class GeoDivision(models.Model):
    division_id = models.AutoField(primary_key=True, db_column='division_id', verbose_name="Division Id")
   
    division_code = models.CharField(max_length=2, db_column='division_code', verbose_name="Division Code")
    division_geo_code = models.CharField(max_length=2, db_column='division_geo_code', verbose_name="Division Geo Code")
    
    division_name = models.CharField(max_length=100, db_column='division_name', verbose_name="Division Name")
    division_name_bn = models.CharField(max_length=100, null=True, blank=True, db_column='division_name_bn', verbose_name="Division Name Bn")
    
	# 
    card_type = models.SmallIntegerField(null=True, blank=True, verbose_name="Card Type", db_column='card_type')
    land_area = models.FloatField(null=True, blank=True, db_column='land_area', verbose_name="Land Area")
    river_area = models.FloatField(null=True, blank=True, db_column='river_area', verbose_name="River Area")
    forest_area = models.FloatField(null=True, blank=True, db_column='forest_area', verbose_name="Forest Area")
    status = models.CharField(max_length=2, null=True, blank=True, db_column='status', verbose_name="Status")
    sorting_order = models.IntegerField(null=True, blank=True, db_column='sorting_order', verbose_name="Sorting Order")
    
    def __str__(self) -> str:
        return self.division_name or ''

    class Meta:
        db_table = 'lkp_geo_divisions'
        verbose_name = 'Geo Division'
        verbose_name_plural = 'Geo Divisions'
		
		
class GeoDistrict(models.Model):
    district_id = models.AutoField(primary_key=True, db_column='district_id', verbose_name="District Id")
    
    division_id = models.IntegerField(null=True, blank=True, db_column='division_id', verbose_name="Division Id")
    division_geo_code = models.CharField(max_length=2, db_column='division_geo_code', verbose_name="Division Geo Code")
    
    district_code = models.CharField(max_length=2, db_column='district_code', verbose_name="District Code")
    district_geo_code = models.CharField(max_length=4, db_column='district_geo_code', verbose_name="District Geo Code")
    
    district_name = models.CharField(max_length=100, db_column='district_name', verbose_name="District Name")
    district_name_bn = models.CharField(max_length=100, null=True, blank=True, db_column='district_name_bn', verbose_name="District Name Bn")
    
	# Common fields
    card_type = models.SmallIntegerField(null=True, blank=True, verbose_name="Card Type", db_column='card_type')
    land_area = models.FloatField(null=True, blank=True, db_column='land_area', verbose_name="Land Area")
    river_area = models.FloatField(null=True, blank=True, db_column='river_area', verbose_name="River Area")
    forest_area = models.FloatField(null=True, blank=True, db_column='forest_area', verbose_name="Forest Area")
    status = models.CharField(max_length=2, null=True, blank=True, db_column='status', verbose_name="Status")
    sorting_order = models.IntegerField(null=True, blank=True, db_column='sorting_order', verbose_name="Sorting Order")

    def __str__(self) -> str:
        return self.district_name or ''

    class Meta:
        db_table = 'lkp_geo_districts'
        verbose_name = 'Geo District'
        verbose_name_plural = 'Geo Districts'
		
		
class GeoCityCorporation(models.Model):
    city_corporation_id = models.AutoField(primary_key=True, db_column='city_corporation_id', verbose_name="City Corporation Id")
    district_id = models.IntegerField(null=True, blank=True, db_column='district_id', verbose_name="District Id")
    district_geo_code = models.CharField(max_length=4, db_column='district_geo_code', verbose_name="District Geo Code")
    
    city_corporation_code = models.CharField(max_length=2, db_column='city_corporation_code', verbose_name="City Corporation Code")
    city_corporation_geo_code = models.CharField(max_length=6, db_column='city_corporation_geo_code', verbose_name="City Corporation Geo Code")
    
    city_corporation_name = models.CharField(max_length=100, db_column='city_corporation_name', verbose_name="City Corporation Name")
    city_corporation_name_bn = models.CharField(max_length=100, null=True, blank=True, db_column='city_corporation_name_bn', verbose_name="City Corporation Name Bn")
	
	# Common fields
    card_type = models.SmallIntegerField(null=True, blank=True, verbose_name="Card Type", db_column='card_type')
    land_area = models.FloatField(null=True, blank=True, db_column='land_area', verbose_name="Land Area")
    river_area = models.FloatField(null=True, blank=True, db_column='river_area', verbose_name="River Area")
    forest_area = models.FloatField(null=True, blank=True, db_column='forest_area', verbose_name="Forest Area")
    status = models.CharField(max_length=2, null=True, blank=True, db_column='status', verbose_name="Status")
    sorting_order = models.IntegerField(null=True, blank=True, db_column='sorting_order', verbose_name="Sorting Order")

    def __str__(self) -> str:
        return self.city_corporation_name or ''

    class Meta:
        db_table = 'lkp_geo_city_corporations'
        verbose_name = 'Geo City Corporation'
        verbose_name_plural = 'Geo City Corporations'
		
		
class GeoUpazila(models.Model):
    upazila_id = models.AutoField(primary_key=True, db_column='upazila_id', verbose_name="Upazila Id")
    district_id = models.IntegerField(null=True, blank=True, db_column='district_id', verbose_name="District Id")
    district_geo_code = models.CharField(max_length=4, db_column='district_geo_code', verbose_name="District Geo Code")
    
    upazila_code = models.CharField(max_length=2, db_column='upazila_thana_code', verbose_name="Upazila Code")
    upazila_geo_code = models.CharField(max_length=8, db_column='upazila_thana_geo_code', verbose_name="Upazila Geo Code")

    upazila_name = models.CharField(max_length=100, db_column='upazila_thana_name', verbose_name="Upazila Name")
    upazila_name_bn = models.CharField(max_length=100, null=True, blank=True, db_column='upazila_thana_name_bn', verbose_name="Upazila Name Bn")
    
    is_city_corporation = models.BooleanField(default=False, db_column='is_city_corporation', verbose_name="Is City Corporation")
    city_corporation_id = models.IntegerField(null=True, blank=True, db_column='city_corporation_id', verbose_name="City Corporation Id")
    city_corporation_geo_code = models.CharField(null=True, blank=True, max_length=6, db_column='city_corporation_geo_code', verbose_name="City Corporation Geo Code")

    # Common fields
    card_type = models.SmallIntegerField(null=True, blank=True, verbose_name="Card Type", db_column='card_type')
    land_area = models.FloatField(null=True, blank=True, db_column='land_area', verbose_name="Land Area")
    river_area = models.FloatField(null=True, blank=True, db_column='river_area', verbose_name="River Area")
    forest_area = models.FloatField(null=True, blank=True, db_column='forest_area', verbose_name="Forest Area")
    status = models.CharField(max_length=2, null=True, blank=True, db_column='status', verbose_name="Status")
    sorting_order = models.IntegerField(null=True, blank=True, db_column='sorting_order', verbose_name="Sorting Order")

    def __str__(self) -> str:
        return self.upazila_name or ''

    class Meta:
        db_table = 'lkp_geo_upazilas'
        verbose_name = 'Geo Upazila'
        verbose_name_plural = 'Geo Upazilas'
		
		
class GeoMunicipality(models.Model):
    municipality_id = models.AutoField(primary_key=True, db_column='municipality_id', verbose_name="Municipality Id")
    upazila_id = models.IntegerField(null=True, blank=True, db_column='upazila_id', verbose_name="Upazila Id")
    upazila_geo_code = models.CharField(max_length=8, db_column='upazila_thana_geo_code', verbose_name="Upazila Geo Code")

    municipality_code = models.CharField(max_length=2, db_column='municipality_code', verbose_name="Municipality Code")
    municipality_geo_code = models.CharField(max_length=10, db_column='municipality_geo_code', verbose_name="Municipality Geo Code")

    municipality_name = models.CharField(max_length=100, db_column='municipality_name', verbose_name="Municipality Name")
    municipality_name_bn = models.CharField(max_length=100, null=True, blank=True, db_column='municipality_name_bn', verbose_name="Municipality Name Bn")

    rmo = models.SmallIntegerField(null=True, blank=True, db_column='rmo', verbose_name="RMO")

    card_type = models.SmallIntegerField(null=True, blank=True, db_column='card_type', verbose_name="Card Type")
    land_area = models.FloatField(null=True, blank=True, db_column='land_area', verbose_name="Land Area")
    river_area = models.FloatField(null=True, blank=True, db_column='river_area', verbose_name="River Area")
    forest_area = models.FloatField(null=True, blank=True, db_column='forest_area', verbose_name="Forest Area")
    status = models.CharField(max_length=2, null=True, blank=True, db_column='status', verbose_name="Status")
    sorting_order = models.IntegerField(null=True, blank=True, db_column='sorting_order', verbose_name="Sorting Order")

    def __str__(self):
        return self.municipality_name or ''

    class Meta:
        db_table = 'lkp_geo_municipalities'
		
		
class GeoUnion(models.Model):
    union_id = models.AutoField(primary_key=True, db_column='union_id', verbose_name="Union Id")
    upazila_id = models.IntegerField(null=True, blank=True, db_column='upazila_id', verbose_name="Upazila Id")
    upazila_geo_code = models.CharField(max_length=8, db_column='upazila_thana_geo_code', verbose_name="Upazila Geo Code")

    union_code = models.CharField(max_length=3, db_column='union_ward_code', verbose_name="Union Code")
    union_geo_code = models.CharField(max_length=13, db_column='union_ward_geo_code', verbose_name="Union Geo Code")

    union_name = models.CharField(max_length=100, db_column='union_ward_name', verbose_name="Union Name")
    union_name_bn = models.CharField(max_length=100, null=True, blank=True, db_column='union_ward_name_bn', verbose_name="Union Name Bn")

    is_municipality = models.BooleanField(default=False, db_column='is_municipality', verbose_name="Is Municipality")
    municipality_id = models.IntegerField(null=True, blank=True, db_column='municipality_id', verbose_name="Municipality Id")
    municipality_geo_code = models.CharField(null=True, blank=True, max_length=10, db_column='municipality_geo_code', verbose_name="Municipality Geo Code")

    rmo = models.SmallIntegerField(null=True, blank=True, db_column='rmo', verbose_name="RMO")
    total_part = models.SmallIntegerField(null=True, blank=True, db_column='total_no', verbose_name="Total Part")
    part_no = models.SmallIntegerField(null=True, blank=True, db_column='part_no', verbose_name="Part No")

    card_type = models.SmallIntegerField(null=True, blank=True, db_column='card_type', verbose_name="Card Type")
    land_area = models.FloatField(null=True, blank=True, db_column='land_area', verbose_name="Land Area")
    river_area = models.FloatField(null=True, blank=True, db_column='river_area', verbose_name="River Area")
    forest_area = models.FloatField(null=True, blank=True, db_column='forest_area', verbose_name="Forest Area")
    status = models.CharField(max_length=2, null=True, blank=True, db_column='status', verbose_name="Status")
    sorting_order = models.IntegerField(null=True, blank=True, db_column='sorting_order', verbose_name="Sorting Order")

    def __str__(self):
        return self.union_name or ''

    class Meta:
        db_table = 'lkp_geo_unions'
		
		
class GeoMauza(models.Model):
    mauza_id = models.AutoField(primary_key=True, db_column='mauza_id', verbose_name="Mauza Id")
    union_id = models.IntegerField(null=True, blank=True, db_column='union_id', verbose_name="Union Id")
    union_geo_code = models.CharField(max_length=13, db_column='union_ward_geo_code', verbose_name="Union Geo Code")

    mauza_code = models.CharField(max_length=3, db_column='mauza_code', verbose_name="Mauza Code")
    mauza_geo_code = models.CharField(max_length=16, db_column='mauza_geo_code', verbose_name="Mauza Geo Code")

    mauza_name = models.CharField(max_length=100, db_column='mauza_name', verbose_name="Mauza Name")
    mauza_name_bn = models.CharField(max_length=100, null=True, blank=True, db_column='mauza_name_bn', verbose_name="Mauza Name Bn")

    jl_no = models.CharField(max_length=10, null=True, blank=True, db_column='jl_no', verbose_name="JL No")
    rmo = models.SmallIntegerField(null=True, blank=True, db_column='rmo', verbose_name="RMO")
    total_part = models.SmallIntegerField(null=True, blank=True, db_column='total_no', verbose_name="Total Part")
    part_no = models.SmallIntegerField(null=True, blank=True, db_column='part_no', verbose_name="Part No")

    card_type = models.SmallIntegerField(null=True, blank=True, db_column='card_type', verbose_name="Card Type")
    land_area = models.FloatField(null=True, blank=True, db_column='land_area', verbose_name="Land Area")
    river_area = models.FloatField(null=True, blank=True, db_column='river_area', verbose_name="River Area")
    forest_area = models.FloatField(null=True, blank=True, db_column='forest_area', verbose_name="Forest Area")
    status = models.CharField(max_length=2, null=True, blank=True, db_column='status', verbose_name="Status")
    sorting_order = models.IntegerField(null=True, blank=True, db_column='sorting_order', verbose_name="Sorting Order")

    def __str__(self):
        return self.mauza_name or ''

    class Meta:
        db_table = 'lkp_geo_mauzas'
				
		
class GeoVillage(models.Model):
    village_id = models.AutoField(primary_key=True, db_column='village_id', verbose_name="Village Id")
    mauza_id = models.IntegerField(null=True, blank=True, db_column='mauza_id', verbose_name="Mauza Id")
    mauza_geo_code = models.CharField(max_length=16, db_column='mauza_geo_code', verbose_name="Mauza Geo Code")

    village_code = models.CharField(max_length=3, db_column='village_code', verbose_name="Village Code")
    village_geo_code = models.CharField(max_length=19, db_column='village_geo_code', verbose_name="Village Geo Code")

    village_name = models.CharField(max_length=100, db_column='village_name', verbose_name="Village Name")
    village_name_bn = models.CharField(max_length=100, null=True, blank=True, db_column='village_name_bn', verbose_name="Village Name Bn")

    jl_no = models.CharField(max_length=10, null=True, blank=True, db_column='jl_no', verbose_name="JL No")
    rmo = models.SmallIntegerField(null=True, blank=True, db_column='rmo', verbose_name="RMO")
    total_part = models.SmallIntegerField(null=True, blank=True, db_column='total_no', verbose_name="Total Part")
    part_no = models.SmallIntegerField(null=True, blank=True, db_column='part_no', verbose_name="Part No")

    card_type = models.SmallIntegerField(null=True, blank=True, db_column='card_type', verbose_name="Card Type")
    land_area = models.FloatField(null=True, blank=True, db_column='land_area', verbose_name="Land Area")
    river_area = models.FloatField(null=True, blank=True, db_column='river_area', verbose_name="River Area")
    forest_area = models.FloatField(null=True, blank=True, db_column='forest_area', verbose_name="Forest Area")
    status = models.CharField(max_length=2, null=True, blank=True, db_column='status', verbose_name="Status")
    sorting_order = models.IntegerField(null=True, blank=True, db_column='sorting_order', verbose_name="Sorting Order")

    def __str__(self):
        return self.village_name or ''

    class Meta:
        db_table = 'lkp_geo_villages'
        
        
# Visitor Tracking Model

class VisitorLog(models.Model):
    """
    Tracks visitor activity based on IP address.
    """
    id = models.AutoField(primary_key=True)
    ip_address = models.GenericIPAddressField()
    login_time = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "tbl_visitor_logs"
        indexes = [
            models.Index(fields=["ip_address"]),
            models.Index(fields=["login_time"]),
        ]

        ordering = ["-login_time"]

    def __str__(self) -> str:
        return f"{self.ip_address} - {self.login_time.strftime('%Y-%m-%d %H:%M:%S')}"

