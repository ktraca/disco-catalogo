// Os 15 gêneros oficiais do Discogs, em português do Brasil.
const PT = {
  'Blues': 'blues',
  'Brass & Military': 'fanfarra e militar',
  "Children's": 'infantil',
  'Classical': 'clássica',
  'Electronic': 'eletrônica',
  'Folk, World, & Country': 'folk, world e country',
  'Funk / Soul': 'funk e soul',
  'Hip Hop': 'hip hop',
  'Jazz': 'jazz',
  'Latin': 'latina',
  'Non-Music': 'não musical',
  'Pop': 'pop',
  'Reggae': 'reggae',
  'Rock': 'rock',
  'Stage & Screen': 'trilhas e musicais',
};

export const genreLabel = (g) => PT[g] || g.toLowerCase();
