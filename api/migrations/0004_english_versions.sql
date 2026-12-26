-- Three versions had Indonesian names. The versions themselves come from seed/ on every start, but requests keep theirs.
UPDATE offers SET variant = CASE variant
  WHEN 'selasar-jauh' THEN 'selasar-long-range'
  WHEN 'serambi-enam' THEN 'serambi-six'
  WHEN 'lumbung-empat-roda' THEN 'lumbung-awd'
  ELSE variant
END;
