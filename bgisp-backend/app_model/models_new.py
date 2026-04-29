
import os
import uuid
from django.contrib.auth.models import User
from django.db import models
from django.db.models import Max
from uuid import uuid4



# -------- Model ----------

class GeoDivision(models.Model):
    division = models.OneToOneField(
        Division, 
        on_delete=models.CASCADE, 
        primary_key=True, 
        db_column='division_id', 
        related_name='geo_division', 
        verbose_name="Division"
    )
    
    card_type = models.SmallIntegerField(null=True, blank=True, verbose_name="Card Type", db_column='card_type')
    land_area = models.FloatField(null=True, blank=True, db_column='land_area', verbose_name="Land Area")
    river_area = models.FloatField(null=True, blank=True, db_column='river_area', verbose_name="River Area")
    forest_area = models.FloatField(null=True, blank=True, db_column='forest_area', verbose_name="Forest Area")
    status = models.CharField(max_length=2, null=True, blank=True, db_column='status', verbose_name="Status")

    def __str__(self) -> str:
        return self.division.DivisionName or ''

    class Meta:
        db_table = 'lkp_geo_divisions'
        verbose_name = 'Geo Division'
        verbose_name_plural = 'Geo Divisions'
		
		
class GeoDistrict(models.Model):
    district = models.OneToOneField(
        District,
        on_delete=models.CASCADE,
        primary_key=True,
        db_column='district_id',
        related_name='geo_district_info',
        verbose_name="District"
    )

    card_type = models.SmallIntegerField(null=True, blank=True, verbose_name="Card Type", db_column='card_type')
    land_area = models.FloatField(null=True, blank=True, db_column='land_area', verbose_name="Land Area")
    river_area = models.FloatField(null=True, blank=True, db_column='river_area', verbose_name="River Area")
    forest_area = models.FloatField(null=True, blank=True, db_column='forest_area', verbose_name="Forest Area")
    status = models.CharField(max_length=2, null=True, blank=True, db_column='status', verbose_name="Status")
    sorting_order = models.IntegerField(null=True, blank=True, db_column='sorting_order', verbose_name="Sorting Order")

    def __str__(self):
        return self.District.DistrictName or ''

    class Meta:
        db_table = 'lkp_geo_districts'
        verbose_name = 'Geo District'
        verbose_name_plural = 'Geo Districts'
		

class GeoCityCorporation(models.Model):
    city_corporation = models.OneToOneField(
        CityCorporation,
        on_delete=models.CASCADE,
        primary_key=True,
        db_column='city_corporation_id',
        related_name='geo_city_info',
        verbose_name="City Corporation"
    )

    card_type = models.SmallIntegerField(null=True, blank=True, db_column='card_type', verbose_name="Card Type")
    land_area = models.FloatField(null=True, blank=True, db_column='land_area', verbose_name="Land Area")
    river_area = models.FloatField(null=True, blank=True, db_column='river_area', verbose_name="River Area")
    forest_area = models.FloatField(null=True, blank=True, db_column='forest_area', verbose_name="Forest Area")
    status = models.CharField(max_length=2, null=True, blank=True, db_column='status', verbose_name="Status")
    sorting_order = models.IntegerField(null=True, blank=True, db_column='sorting_order', verbose_name="Sorting Order")

    def __str__(self):
        return self.city_corporation.CityCorporationName or ''

    class Meta:
        db_table = 'lkp_geo_city_corporations'
        verbose_name = 'Geo City Corporation'
        verbose_name_plural = 'Geo City Corporations'     


