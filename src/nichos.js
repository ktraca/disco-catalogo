// Onde cada disco fica na estante, conforme a planilha "Distribuição dos discos por nicho".
// Quatro nichos; dentro de cada um, os discos na ordem da planilha (a posição conta
// seguida pelas seções do nicho). Coleção: A = Alfredo, E = Esposa.
// Para mudar a estante, edite aqui mantendo a mesma ordem da planilha.

export const NICHOS = [
  { n: 1, label: 'Internacional + Rock e pop nacional' },
  { n: 2, label: 'MPB' },
  { n: 3, label: 'MPB + Samba e axé + Regional' },
  { n: 4, label: 'Regional e sertanejo + Coletâneas, trilhas e outros' },
];

// [nicho, seção, [[artista, título, ano, coleção], …]]
const SECOES = [
  [1, 'Internacional', [
    ['The Beatles', 'Let It Be', 1985, 'A'],
    ['The Beatles', 'The Beatles', 2018, 'A'],
    ['The Beatles', 'Abbey Road', 2019, 'A'],
    ['John Lennon', 'The John Lennon Collection', 1985, 'E'],
    ['Bee Gees', 'Spirits Having Flown', 1979, 'E'],
    ['Bob Dylan', "Bob Dylan's Greatest Hits Vol. I", 1979, 'E'],
    ['Bob Marley', 'Chances Are', 1981, 'E'],
    ['Bob Marley & The Wailers', 'Legend - The Best Of Bob Marley And The Wailers', 2015, 'A'],
    ['Carpenters', 'A Arte De Carpenters', 1987, 'E'],
    ['The Dave Brubeck Quartet', 'Time Out', 2015, 'A'],
    ['Dionne Warwick', 'No Night So Long', 1980, 'E'],
    ['Elton John', 'Os Grandes Sucessos De Elton John', 1977, 'A'],
    ['Elvis Presley', 'Elvis 50th Anniversary', null, 'E'],
    ['Elvis Presley', 'O Melhor De Elvis Volume Um', 1982, 'E'],
    ['Eric Clapton', 'Unplugged', 1992, 'A'],
    ['Genesis', 'A Trick Of The Tail', null, 'E'],
    ['Glenn Miller And His Orchestra', 'Os 16 Maiores Sucessos Da Saudosa Orquestra Glenn Miller', 1987, 'E'],
    ['Johnny Mathis', "I'm Coming Home", 1974, 'E'],
    ['Johnny Mathis', '14 Special Hits', 1993, 'E'],
    ['Karyn White', 'Karyn White', 1989, 'E'],
    ['Kenny Rogers', 'Twenty Greatest Hits', 1985, 'E'],
    ['Louis Armstrong', 'Louis Armstrong & His Friends', 1979, 'E'],
    ['Luis Miguel', 'Romance', 1992, 'E'],
    ['Maurice Ravel · Orchestre De Paris · Daniel Barenboim', 'Bolero (La Valse · Pavane Pour Une Infante Défunte · Daphnis Et Chloé: Suite No. 2)', 1982, 'E'],
    ['Mercedes Sosa', 'A Arte De Mercedes Sosa', 1977, 'E'],
    ['Michael Jackson', 'Thriller', 2015, 'A'],
    ['Michael Jackson', 'Off The Wall', 2016, 'A'],
    ['Stan Getz, João Gilberto Featuring Antonio Carlos Jobim', 'Getz / Gilberto', 2014, 'A'],
    ['Miles Davis', 'Kind Of Blue', 2010, 'E'],
    ['Nat King Cole', 'The Complete Nat King Cole', 1992, 'E'],
    ['Natalie Cole', 'Unforgettable With Love', 1991, 'E'],
    ['Nirvana', 'Nevermind', 1991, 'A'],
    ['Pearl Jam', 'Ten', 2017, 'A'],
    ['Pink Floyd', 'The Dark Side Of The Moon', 2023, 'A'],
    ['The Platters', "The Platters' Golden Hits", 1980, 'E'],
    ['The Rolling Stones', 'Tattoo You', null, 'E'],
    ['Simon & Garfunkel', "Simon And Garfunkel's Greatest Hits", null, 'E'],
  ]],
  [1, 'Rock e pop nacional', [
    ['Cazuza', 'O Tempo Não Pára - Cazuza Ao Vivo', 1988, 'E'],
    ['Cazuza', 'Burguesia', 1989, 'A'],
    ['Chico Science & Nação Zumbi', 'Afrociberdelia', 2010, 'A'],
    ['Chico Science & Nação Zumbi', 'Da Lama Ao Caos', 2014, 'A'],
    ['Jorge Ben', 'A Tábua De Esmeralda', null, 'A'],
    ['Lulu Santos', 'Toda Forma De Amor', 1988, 'E'],
    ['Marco Antonio Araujo', 'Lucas', 1984, 'E'],
    ['O Terno', '<Atrás/Além>', 2024, 'A'],
    ['O Terno', 'Melhor Do Que Parece', 2024, 'A'],
    ['Os Novos Baianos', 'Acabou Chorare', 2013, 'A'],
    ['Os Novos Baianos', 'Novos Baianos F.C.', 2016, 'A'],
    ['Os Paralamas Do Sucesso', 'Selvagem?', 2024, 'A'],
    ['Raul Seixas', 'Rock', 1985, 'E'],
    ['Raul Seixas', 'A Pedra Do Gênesis', 1988, 'A'],
    ['Rita Lee', 'Rita Lee', 1979, 'A'],
    ['Rita Lee', 'Rita Lee', 1980, 'E'],
    ['Rita Lee', "Rita Lee Em Bossa 'N Roll", 1991, 'E'],
    ['Rita Lee & Roberto', 'Saúde', 1981, 'A'],
    ['Rita Lee & Tutti Frutti (3)', 'Fruto Proibido', 2023, 'A'],
    ['Tim Maia', 'O Descobridor Dos Sete Mares', 1983, 'A'],
    ['Titãs', 'Jesus Não Tem Dentes No País Dos Banguelas', 1987, 'A'],
  ]],
  [2, 'MPB', [
    ['Caetano Veloso', 'Uns', 1983, 'E'],
    ['Caetano Veloso', 'Caetanear', 1985, 'E'],
    ['Caetano Veloso', 'Totalmente Demais', 1986, 'E'],
    ['Caetano Veloso', 'Caetano', 1987, 'E'],
    ['Caetano Veloso', 'Circuladô Vivo', 1992, 'E'],
    ['Caetano Veloso', 'Fina Estampa', 1994, 'E'],
    ['Caetano Veloso E Chico Buarque', 'Juntos E Ao Vivo', 1972, 'E'],
    ['Various', 'Chico Buarque Apresenta Malandro', 1985, 'E'],
    ['Chico Buarque', 'Meus Caros Amigos', 1976, 'E'],
    ['Chico Buarque', 'Chico Buarque', 1978, 'E'],
    ['Chico Buarque', 'Ópera Do Malandro', 1979, 'E'],
    ['Chico Buarque', 'Vida', 1980, 'A'],
    ['Chico Buarque', 'Chico Buarque', 1984, 'E'],
    ['Gilberto Gil', 'Raça Humana', 1984, 'A'],
    ['Gilberto Gil', 'Raça Humana', 1984, 'E'],
    ['Maria Bethânia', 'Mel', 1979, 'E'],
    ['Maria Bethânia', 'Talismã', 1980, 'E'],
    ['Maria Bethânia', 'Simplesmente... Bethânia - O Melhor De Maria Bethânia', 1988, 'E'],
    ['Maria Bethânia', 'As Canções Que Você Fez Pra Mim', 1993, 'E'],
    ['Maria Bethânia', 'Sonho Impossível', 1994, 'E'],
    ['Gal Costa', 'Aquarela do Brasil', 1982, 'E'],
    ['Gal Costa', 'Minha Voz', 1982, 'E'],
    ['Gal Costa', 'Bem Bom', 1985, 'E'],
    ['Elis Regina', 'Ela', 1971, 'E'],
    ['Elis Regina', 'Falso Brilhante', 1976, 'E'],
    ['Elis Regina', 'Saudade Do Brasil', 1980, 'A'],
    ['Elis Regina', '13th Montreux Jazz Festival', 1982, 'A'],
    ['Elis Regina', 'Elis Vive', 1984, 'E'],
    ['Elis Regina', 'Luz Das Estrelas', 1984, 'E'],
    ['Elis Regina', 'Elis, Essa Mulher', 1988, 'E'],
    ['Elis Regina', 'Luz das Estrelas', 1994, 'E'],
    ['Anna Setton', 'O Futuro é Mais Bonito', 2023, 'E'],
    ['Antonio Carlos Jobim', 'Terra Brasilis - II', 1985, 'E'],
    ['Antonio Carlos Jobim', 'Tide', 1987, 'E'],
    ['Djavan', 'Lilás', 1984, 'E'],
    ['Djavan', 'Djavan', 1989, 'A'],
    ['Dorival Caymmi, Nana Caymmi, Danilo Caymmi E Dori Caymmi', 'Caymmi Em Família', 1994, 'E'],
    ['Emilio Santiago', 'Aquarela Brasileira', 1988, 'E'],
    ['Emilio Santiago', 'Aquarela Brasileira 2', 1989, 'E'],
    ['Emilio Santiago', 'Aquarela Brasileira 3', 1990, 'E'],
    ['Emilio Santiago', 'Aquarela Brasileira 4', 1991, 'E'],
    ['Emilio Santiago', 'Aquarela Brasileira 5', 1992, 'E'],
    ['Emilio Santiago', 'Aquarela Brasileira 6', 1993, 'E'],
    ['Fafá De Belém', 'Banho De Cheiro', 1978, 'E'],
    ['Gonzaguinha', 'Caminhos Do Coração', 1982, 'E'],
    ['Ivan Lins', 'Ivan Lins', 1986, 'E'],
    ['João Bosco', 'Gagabirô', 1985, 'E'],
    ['João Gilberto', 'João', 1991, 'E'],
    ['Juarez Moreira', 'Bom Dia', 1989, 'E'],
    ['Luiz Melodia', 'Pérola Negra', 1982, 'E'],
    ['Beto Guedes', 'Amor De Índio', 1978, 'E'],
    ['Beto Guedes', 'Sol De Primavera', 1979, 'E'],
    ['Lo Borges', 'Sonho Real', 1984, 'E'],
    ['Lo Borges', 'A Via-Láctea', 1985, 'E'],
    ['Milton Nascimento', 'Travessia', 1978, 'A'],
    ['Milton Nascimento', 'Caçador De Mim', 1981, 'A'],
    ['Milton Nascimento', 'Miltons', 1988, 'E'],
    ['Milton Nascimento & Lo Borges', 'Clube Da Esquina', 2024, 'A'],
    ['Marisa Monte', 'MM', 1989, 'E'],
    ['Nana Caymmi', 'A Noite Do Meu Bem As Canções De Dolores Duran', 1994, 'E'],
    ['Nana Caymmi & Wagner Tiso', 'Só Louco', 1989, 'E'],
    ['Ney Matogrosso', 'Mato Grosso', 1982, 'E'],
    ['Toquinho', 'Coisas Do Coração', 1986, 'E'],
    ['Toquinho & Vinicius', 'Vinícius & Toquinho', 1974, 'E'],
    ['Miucha & Antonio Carlos Jobim', 'Falando De Amor', 1989, 'E'],
  ]],
  [3, 'MPB', [
    ['Elizeth Cardoso', 'Disco De Ouro', null, 'E'],
    ['Leila Pinheiro', 'Bênção, Bossa Nova', 1989, 'E'],
    ['Maria Creuza', 'Meia Noite', 1977, 'E'],
    ['Maria Creuza', 'Da Cor Do Pecado', 1989, 'E'],
    ['Maysa Matarazzo', 'Os Grandes Sucessos De Maysa', null, 'E'],
    ['Maysa Matarazzo', 'Maysa', 1957, 'E'],
    ['Maysa Matarazzo', 'Para Sempre Maysa', 1977, 'E'],
    ['MPB4', 'MPB-4 Canta Milton', 1993, 'E'],
    ['Nelson Gonçalves', 'E Por Falar Em Paixão', 1988, 'E'],
    ['Quarteto Em Cy', 'Vinicius Em Cy', 1993, 'E'],
    ['Roberto Carlos', 'Roberto Carlos', 1969, 'E'],
    ['Roberto Carlos', 'Roberto Carlos', 1992, 'E'],
    ['Rosa Maria', 'Rosa Maria', 1989, 'E'],
    ['Zizi Possi', 'Dê Um Rolê', 1984, 'E'],
    ['Zizi Possi', 'Zizi', 1986, 'E'],
    ['Zizi Possi', 'Amor & Música', 1987, 'E'],
    ['Zizi Possi', 'Estrebucha Baby', 1989, 'E'],
    ['Zizi Possi', 'Sobre Todas As Coisas', 1991, 'E'],
  ]],
  [3, 'Samba e axé', [
    ['Agepê', 'Me Leva', 1991, 'E'],
    ['Alcione', 'Meu Vício É Você', 1987, 'E'],
    ['Beth Carvalho', 'Nos Botequins Da Vida', 1977, 'E'],
    ['Beth Carvalho', 'De Pé No Chão', 1978, 'E'],
    ['Beth Carvalho', 'Gala 79 Apresenta O Melhor De Beth Carvalho', 1979, 'E'],
    ['Clara Nunes', 'Sucessos De Ouro', null, 'E'],
    ['Clara Nunes', 'Esperança', 1979, 'E'],
    ['Clara Nunes', 'Clara Morena', 1983, 'A'],
    ['Bezerra Da Silva', 'Alô Malandragem, Maloca O Flagrante!', 1986, 'A'],
    ['Jair Rodrigues', '10 Anos Depois', 1974, 'E'],
    ['João Nogueira', 'Clube Do Samba', 1979, 'E'],
    ['Martinho Da Vila', 'Tá Delícia, Tá Gostoso', 1995, 'A'],
    ['Paulinho Da Viola', 'Dez Anos', 1978, 'E'],
    ['Samba Livre', 'Samba Suor & Ouriço - Os 36 Sucessos De Carnaval De Todos Os Tempos Vol. 6', 1983, 'E'],
    ['Various', 'Batucada Fantástica Vol. 2', null, 'A'],
    ["Banda Reflexu's", 'Da Mãe África', 1987, 'E'],
    ['Daniela Mercury', 'O Canto Da Cidade', 1992, 'E'],
  ]],
  [3, 'Regional e sertanejo', [
    ['Alceu Valença', 'Espelho Cristalino', 1977, 'A'],
    ['Alceu Valença', 'Mágico', 1984, 'A'],
    ['Alceu Valença', 'Estação Da Luz', 1985, 'E'],
    ['Alceu Valença', 'Os 14 Maiores Sucessos De Alceu Valença', 1985, 'E'],
    ['Elba Ramalho', 'Alegria', 1982, 'E'],
    ['Elba Ramalho', 'Do Jeito Que A Gente Gosta', 1984, 'E'],
    ['Ednardo', 'Rubi', 1990, 'E'],
    ['Raimundo Fagner', 'Palavra De Amor', 1983, 'E'],
    ['Raimundo Fagner', 'Dez Anos', 1984, 'E'],
    ['Raimundo Fagner', 'Pedras Que Cantam', 1991, 'E'],
    ['Raimundo Fagner', 'Fagner', 1993, 'E'],
  ]],
  [4, 'Regional e sertanejo', [
    ['Banda De Pau E Corda', 'Vivência', 1973, 'E'],
    ['Leandro & Leonardo', 'Leandro & Leonardo', 1990, 'E'],
    ['Chitãozinho & Xororó', 'Chitãozinho & Xororó', 1986, 'A'],
    ['Paulinho Pedra Azul', 'Jardim Da Fantasia', 1982, 'E'],
    ['Sá & Guarabyra', '10 Anos Juntos', 1983, 'E'],
    ['Sá & Guarabyra', 'O Paraíso Agora', 1984, 'E'],
    ['Titane', 'Arraial', 1984, 'E'],
    ['Zé Coco Do Riachão', 'Vôo Das Garças', 1987, 'E'],
    ['Trio Macaíba', 'Trio Macaíba E A Furiosa', 2024, 'E'],
  ]],
  [4, 'Coletâneas, trilhas e outros', [
    ['Barbra Streisand', 'One Voice', 1987, 'E'],
    ['Various', 'Anos Dourados', 1986, 'E'],
    ['Various', 'História Da Música Popular Brasileira - Chico Buarque', 1982, 'E'],
    ['Various', 'História Da Música Popular Brasileira - Gilberto Gil', 1982, 'E'],
    ['Various', 'Músicas Que Marcaram Época', null, 'E'],
    ['Various', 'Nossas Emoções', 1983, 'E'],
    ['Various', 'Os Grandes Sucessos Nacionais Do Scala', 1988, 'E'],
    ['Various', 'Pantanal 2', 1990, 'E'],
    ['Various', 'Passado Presente', 1979, 'E'],
    ['Various', 'Roque Santeiro (Nacional)', 1985, 'E'],
    ['Various', 'Tieta', 1989, 'E'],
    ['Various', 'História Da Música Popular Brasileira - Lupicínio Rodrigues', 1970, 'E'],
    ['Various', 'Nova História Da Música Popular Brasileira - Assis Valente', 1977, 'E'],
    ['Various', 'Nova História Da Música Popular Brasileira - Chico Buarque', 1976, 'E'],
    ['Various', 'Nova História Da Música Popular Brasileira - Lupicínio Rodrigues', 1977, 'E'],
    ['Various', 'Nova História Da Música Popular Brasileira - Milton Nascimento', 1976, 'E'],
    ['Various', 'Nova História Da Música Popular Brasileira - Noel Rosa', 1977, 'E'],
    ['Various', 'Nova História Da Música Popular Brasileira - Paulinho Da Viola', 1976, 'E'],
    ['Various', 'Nova História Da Música Popular Brasileira - Pixinguinha', 1976, 'E'],
    ['Various', 'Discografia Básica Da Música Popular Brasileira', null, 'E'],
    ['Coral Canarinhos Liceanos', 'Natal em Festa', 1976, 'E'],
    ['Carlos Alberto Pinto Fonseca, Ars Nova - Coral da UFMG', 'Missa Afro-Brasileira', 1989, 'E'],
    ['Saint-Preux', 'Concerto', 1974, 'E'],
    ['Various', 'Cine Romance (A Música Romântica De Sucesso De Filmes Famosos)', 1987, 'E'],
  ]],
];

// lista plana: { nicho, ordem, secao, artist, title, year, colecao }
export const ESTANTE = (() => {
  const out = [];
  const ordem = {};
  SECOES.forEach(([nicho, secao, discos]) =>
    discos.forEach(([artist, title, year, c]) => {
      ordem[nicho] = (ordem[nicho] || 0) + 1;
      out.push({ nicho, ordem: ordem[nicho], secao, artist, title, year, colecao: c === 'A' ? 'Alfredo' : 'Esposa' });
    })
  );
  return out;
})();

const norm = (s) =>
  (s || '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s\(\d+\)/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
const words = (s) => new Set(norm(s).split(' ').filter((w) => w.length > 2 && !['the', 'and', 'featuring'].includes(w)));
const overlap = (a, b) => { let n = 0; a.forEach((w) => b.has(w) && n++); return n; };

// Liga cada linha da planilha a um disco do Discogs (pelo título, depois artista, ano e dono).
// isAlfredo(u) diz se o usuário u é o Alfredo; os demais contam como "Esposa".
// Devolve { rows: [{ ...linha, item|null }], byId: Map(id -> [linhas]), extras: [itens fora da planilha] }
export function placeOnShelf(items, isAlfredo) {
  const byTitle = new Map();
  (items || []).forEach((it) => {
    const k = norm(it.title);
    if (!byTitle.has(k)) byTitle.set(k, []);
    byTitle.get(k).push(it);
  });
  const used = new Map(); // id -> quantas linhas já usaram
  const score = (row, it) => {
    let s = 0;
    const ra = norm(row.artist), ia = norm(it.artist);
    if (ra === ia) s += 4;
    else s += Math.min(3, overlap(words(row.artist), words(it.artist)));
    if (row.year && it.year === row.year) s += 2;
    if (!row.year && !it.year) s += 1;
    const owners = it.owners || [];
    if (owners.some((u) => (row.colecao === 'Alfredo') === !!isAlfredo(u))) s += 1;
    // cada cópia física usa um disco; um disco do Discogs só se repete se estiver nas duas coleções
    const n = used.get(it.id) || 0;
    if (n >= Math.max(1, owners.length)) s -= 10;
    return s;
  };
  const findCandidates = (row) => {
    const k = norm(row.title);
    if (byTitle.has(k)) return byTitle.get(k);
    // título um pouco diferente: um contém o outro e o artista bate
    const out = [];
    byTitle.forEach((its, t) => {
      if (t.length > 3 && (t.includes(k) || k.includes(t))) out.push(...its);
    });
    return out.filter((it) => overlap(words(row.artist), words(it.artist)) > 0 || norm(row.artist) === 'various');
  };

  const byId = new Map();
  const rows = ESTANTE.map((row) => {
    const cands = findCandidates(row);
    let best = null, bestS = -Infinity;
    cands.forEach((it) => { const s = score(row, it); if (s > bestS) { best = it; bestS = s; } });
    if (best && bestS < -5) best = null;
    if (best) {
      used.set(best.id, (used.get(best.id) || 0) + 1);
      if (!byId.has(best.id)) byId.set(best.id, []);
      byId.get(best.id).push(row);
    }
    return { ...row, item: best };
  });
  const extras = (items || []).filter((it) => !byId.has(it.id));
  return { rows, byId, extras };
}
