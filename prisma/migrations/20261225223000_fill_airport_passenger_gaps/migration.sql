-- Passenger counts for 54 of the 132 airports the first load found none for,
-- collected on 25 December 2026. A count somebody has entered since is kept.
UPDATE "airport"
SET "annualPassengers" = "data"."count",
    "annualPassengersYear" = "data"."year",
    "annualPassengersSource" = "data"."source"
FROM (VALUES
  ('DAOI', 52835, 2017, 'Wikipedia'),
  ('EDMO', 4229, 2025, 'Wikipedia'),
  ('EGLF', 37805, 2025, 'UK Civil Aviation Authority'),
  ('FAPP', 58700, 2010, 'Wikipedia'),
  ('FBPM', 25259, 2024, 'Statistics Botswana'),
  ('FLHN', 194690, 2025, 'Zambia Airports Corporation'),
  ('FLMF', 33235, 2025, 'Zambia Airports Corporation'),
  ('FLSK', 339965, 2025, 'Zambia Airports Corporation'),
  ('FNBJ', 756028, 2025, 'Expansão'),
  ('FVFA', 548088, 2024, 'ZimStat'),
  ('FVJN', 189271, 2024, 'ZimStat'),
  ('FWCL', 145000, 2023, 'Airport Developments Limited'),
  ('GBYD', 646543, 2025, 'Gambia Bureau of Statistics'),
  ('HCMM', 439879, 2014, 'Wikipedia'),
  ('HJJJ', 1200000, 2024, 'South Sudan Civil Aviation Authority, via Capmad'),
  ('MTCH', 167000, 2025, 'Haiti National Airport Authority, via Juno7'),
  ('MUSC', 612756, 2023, 'Cuban transport ministry, via Prensa Latina'),
  ('MYAM', 308100, 2015, 'Inter-American Development Bank'),
  ('MYEF', 176500, 2015, 'Inter-American Development Bank'),
  ('MYEH', 137100, 2015, 'Inter-American Development Bank'),
  ('MYSM', 70800, 2015, 'Inter-American Development Bank'),
  ('NCRG', 124000, 2015, 'Wikipedia'),
  ('NFTF', 275587, 2019, 'Logistics Cluster'),
  ('NFTV', 34748, 2015, 'Wikipedia'),
  ('NGTA', 100201, 2017, 'Wikipedia'),
  ('NVSS', 115734, 2019, 'Airports Vanuatu, via JICA'),
  ('NVVV', 489416, 2019, 'Airports Vanuatu, via JICA'),
  ('OIMB', 117208, 2016, 'Iran Airports Company, via Wikipedia'),
  ('OMFJ', 164600, 2025, 'UAE statistics centre, via Gulf News'),
  ('OMRK', 1000303, 2025, 'RAK International Airport'),
  ('OOSA', 1702121, 2025, 'Wikipedia'),
  ('OPTU', 9687, 2024, 'Pakistan Civil Aviation Authority, via Wikipedia'),
  ('PLCH', 13000, 2017, 'Logistics Cluster'),
  ('SBBH', 203374, 2023, 'Wikipedia'),
  ('SDCO', 43627, 2019, 'Wikipedia'),
  ('SLAL', 521844, 2023, 'Bolivian civil aviation authority'),
  ('SLOR', 43463, 2023, 'Bolivian civil aviation authority'),
  ('TGPY', 447522, 2019, 'NOW Grenada'),
  ('TKPK', 399706, 2008, 'Wikipedia'),
  ('TVSA', 282261, 2024, 'Office of the Prime Minister, Saint Vincent'),
  ('UAIT', 359500, 2023, 'Ontustik TV'),
  ('UCFL', 40300, 2024, 'Wikipedia'),
  ('UTDK', 295000, 2023, 'Tajik civil aviation agency, via TASS'),
  ('UTDL', 799201, 2024, 'Wikipedia'),
  ('UTDT', 130000, 2023, 'Tajik civil aviation agency, via TASS'),
  ('VDSA', 1470000, 2025, 'Agence Kampuchea Presse'),
  ('VLVT', 2336621, 2019, 'Logistics Cluster'),
  ('VNPR', 946745, 2025, 'Pokhara International Airport, via Republica'),
  ('VRMH', 86874, 2025, 'Statistics Maldives'),
  ('VRMM', 8280000, 2025, 'Maldives Airports Company'),
  ('VYNT', 100000, 2013, 'Wikipedia'),
  ('WBSB', 1464245, 2024, 'Brunei transport ministry, via The Star'),
  ('WSSL', 26700, 2015, 'Changi Airport Group'),
  ('ZMCK', 2448415, 2025, 'Wikipedia')
) AS "data" ("icao", "count", "year", "source")
WHERE "airport"."icaoCode" = "data"."icao"
  AND "airport"."annualPassengers" IS NULL;

-- The count puts these on the other side of the million that parts commercial
-- airports from local ones. A type somebody has changed since is kept.
UPDATE "airport"
SET "aerodromeType" = "data"."to"::"AerodromeType"
FROM (VALUES
  ('OMRK', 'local', 'commercial'),
  ('OOSA', 'local', 'commercial'),
  ('TGPY', 'commercial', 'local'),
  ('VDSA', 'local', 'commercial')
) AS "data" ("icao", "from", "to")
WHERE "airport"."icaoCode" = "data"."icao"
  AND "airport"."aerodromeType" = "data"."from"::"AerodromeType";
