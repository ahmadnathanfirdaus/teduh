-- The colors had Indonesian names in the code. The colors themselves come from seed/ on every start, but requests keep theirs.
UPDATE offers SET color = CASE color
  WHEN 'kunyit' THEN 'turmeric'
  WHEN 'kapur' THEN 'chalk'
  WHEN 'abu' THEN 'rain'
  WHEN 'lumut' THEN 'moss'
  WHEN 'bata' THEN 'brick'
  WHEN 'arang' THEN 'charcoal'
  ELSE color
END;
