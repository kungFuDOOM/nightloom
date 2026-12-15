// The datasets on NYC Open Data (data.cityofnewyork.us) the island uses,
// with the fields read and the filter to Manhattan. Field names are those
// the portal's own metadata lists for each dataset.
export const sources=[
  {name:'buildings',id:'5zhs-2jue',title:'Building Footprints',agency:'Office of Technology and Innovation',
    select:'the_geom,bin,base_bbl,mappluto_bbl,construction_year,feature_code,ground_elevation,height_roof,last_status_type',
    where:"starts_with(base_bbl,'1')"},
  {name:'lots',id:'64uk-42ks',title:'Primary Land Use Tax Lot Output (PLUTO)',agency:'Department of City Planning',
    select:'bbl,bldgclass,landuse,numfloors,yearbuilt,lotarea,bldgarea,unitsres,histdist,latitude,longitude',
    where:"borough='MN'"},
  {name:'shore',id:'gthc-hcne',title:'Borough Boundaries',agency:'Department of City Planning',
    select:'the_geom,borocode,boroname',where:"borocode='1'"},
  {name:'parks',id:'enfh-gkve',title:'Parks Properties',agency:'Department of Parks and Recreation',
    select:'multipolygon,name311,signname,typecategory,acres,class,subcategory',where:"borough='M'"},
  {name:'streets',id:'inkn-q76z',title:'Centerline',agency:'Office of Technology and Innovation',
    select:'the_geom,full_street_name,rw_type,streetwidth,number_total_lanes,trafdir,carto_display_level',
    where:"boroughcode='1'"}
]

export const terms='https://opendata.cityofnewyork.us/overview/#termsofuse'
