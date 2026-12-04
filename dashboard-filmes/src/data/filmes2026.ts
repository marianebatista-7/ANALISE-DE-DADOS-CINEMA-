export interface Filme {
  rank: number;
  tituloPt: string;
  tituloOriginal: string;
  distribuidora: string;
  generoCompleto: string;
  generoPrincipal: string;
  anoLancamento: number;
  dataLancamento: string;
  diretor: string;
  orcamento: number;
  bilheteriaMundial: number;
  bilheteriaEua: number;
  bilheteriaInternacional: number;
  pctEua: number;
  pctInternacional: number;
  sinopse: string;
  posterGradiente: string;
}

interface RawFilme {
  rank: number;
  tituloPt: string;
  tituloOriginal: string;
  distribuidora: string;
  generoCompleto: string;
  generoPrincipal: string;
  anoLancamento: number;
  dataLancamento: string;
  diretor: string;
  orcamento: number;
  bilheteriaMundial: number;
  bilheteriaEua: number;
  bilheteriaInternacional: number;
  sinopse: string;
  posterGradiente: string;
}

const RAW_FILMES: RawFilme[] = [
  {
    rank: 1,
    tituloPt: "Homem-Aranha: Um Novo Dia",
    tituloOriginal: "Spider-Man: Brand New Day",
    distribuidora: "Sony Pictures",
    generoCompleto: "Ação / Super-herói",
    generoPrincipal: "Ação",
    anoLancamento: 2026,
    dataLancamento: "2026-07-31",
    diretor: "Destin Daniel Cretton",
    orcamento: 250000000,
    bilheteriaMundial: 2524006105,
    bilheteriaEua: 959082733,
    bilheteriaInternacional: 1564923372,
    sinopse:
      "Após o mundo esquecer sua verdadeira identidade, Peter Parker tenta equilibrar a vida universitária anônima em Nova York com uma nova ameaça urbana que coloca antigos aliados em rota de colisão.",
    posterGradiente: "from-blue-600 via-indigo-800 to-rose-700",
  },
  {
    rank: 2,
    tituloPt: "A Odisseia",
    tituloOriginal: "The Odyssey",
    distribuidora: "Universal Pictures",
    generoCompleto: "Aventura / Épico",
    generoPrincipal: "Aventura",
    anoLancamento: 2026,
    dataLancamento: "2026-07-17",
    diretor: "Christopher Nolan",
    orcamento: 250000000,
    bilheteriaMundial: 1806885248,
    bilheteriaEua: 625595435,
    bilheteriaInternacional: 1181289813,
    sinopse:
      "Adaptação épica filmada em IMAX da jornada de dez anos de Odisseu para retornar a Ítaca após a Guerra de Troia, enfrentando mares implacáveis, deuses e provações míticas.",
    posterGradiente: "from-amber-600 via-stone-800 to-slate-950",
  },
  {
    rank: 3,
    tituloPt: "Toy Story 5",
    tituloOriginal: "Toy Story 5",
    distribuidora: "Walt Disney / Pixar",
    generoCompleto: "Animação",
    generoPrincipal: "Animação",
    anoLancamento: 2026,
    dataLancamento: "2026-06-19",
    diretor: "Andrew Stanton",
    orcamento: 200000000,
    bilheteriaMundial: 1149682008,
    bilheteriaEua: 480294461,
    bilheteriaInternacional: 669387547,
    sinopse:
      "Woody, Buzz Lightyear e a turma enfrentam o maior desafio da era moderna: conquistar a atenção das crianças em um mundo dominado por telas e dispositivos eletrônicos.",
    posterGradiente: "from-sky-500 via-blue-700 to-amber-500",
  },
  {
    rank: 4,
    tituloPt: "Michael",
    tituloOriginal: "Michael",
    distribuidora: "Lionsgate / Universal",
    generoCompleto: "Biografia / Musical",
    generoPrincipal: "Biografia",
    anoLancamento: 2026,
    dataLancamento: "2026-04-24",
    diretor: "Antoine Fuqua",
    orcamento: 155000000,
    bilheteriaMundial: 1028703388,
    bilheteriaEua: 372303388,
    bilheteriaInternacional: 656400000,
    sinopse:
      "Cinebiografia monumental que retrata os triunfos artísticos, as turnês históricas e os bastidores pessoais da trajetória de Michael Jackson, o Rei do Pop.",
    posterGradiente: "from-amber-500 via-yellow-700 to-zinc-900",
  },
  {
    rank: 5,
    tituloPt: "Super Mario Galaxy: O Filme",
    tituloOriginal: "The Super Mario Galaxy Movie",
    distribuidora: "Universal / Illumination",
    generoCompleto: "Animação",
    generoPrincipal: "Animação",
    anoLancamento: 2026,
    dataLancamento: "2026-04-01",
    diretor: "Aaron Horvath & Michael Jelenic",
    orcamento: 140000000,
    bilheteriaMundial: 1013300835,
    bilheteriaEua: 429814610,
    bilheteriaInternacional: 583486225,
    sinopse:
      "Mario, Luigi e a Princesa Peach embarcam em uma jornada interplanetária ao lado de Rosalina para impedir que Bowser domine o centro do universo.",
    posterGradiente: "from-indigo-600 via-purple-700 to-cyan-500",
  },
  {
    rank: 6,
    tituloPt: "O Diabo Veste Prada 2",
    tituloOriginal: "The Devil Wears Prada 2",
    distribuidora: "20th Century Studios",
    generoCompleto: "Comédia / Drama",
    generoPrincipal: "Comédia",
    anoLancamento: 2026,
    dataLancamento: "2026-05-01",
    diretor: "David Frankel",
    orcamento: 85000000,
    bilheteriaMundial: 693492689,
    bilheteriaEua: 220556651,
    bilheteriaInternacional: 472936038,
    sinopse:
      "Miranda Priestly luta para manter a relevância da revista Runway diante do declínio da mídia impressa, precisando negociar com sua antiga assistente Emily Charlton, agora executiva de um grupo de luxo.",
    posterGradiente: "from-rose-600 via-red-800 to-zinc-950",
  },
  {
    rank: 7,
    tituloPt: "Devoradores de Estrelas",
    tituloOriginal: "Project Hail Mary",
    distribuidora: "Amazon MGM / Sony",
    generoCompleto: "Ficção Científica",
    generoPrincipal: "Ficção Científica",
    anoLancamento: 2026,
    dataLancamento: "2026-03-20",
    diretor: "Phil Lord & Christopher Miller",
    orcamento: 150000000,
    bilheteriaMundial: 685231348,
    bilheteriaEua: 344050007,
    bilheteriaInternacional: 341181341,
    sinopse:
      "Um professor de ciências acorda em uma nave espacial a anos-luz da Terra sem memória de como chegou lá, descobrindo ser o único sobrevivente de uma missão desesperada para salvar o Sol.",
    posterGradiente: "from-cyan-600 via-slate-800 to-amber-600",
  },
  {
    rank: 8,
    tituloPt: "Pegasus 3",
    tituloOriginal: "Pegasus 3",
    distribuidora: "Maoyan / Alibaba",
    generoCompleto: "Esporte / Comédia",
    generoPrincipal: "Esporte",
    anoLancamento: 2026,
    dataLancamento: "2026-02-17",
    diretor: "Han Han",
    orcamento: 70000000,
    bilheteriaMundial: 656479450,
    bilheteriaEua: 1374946,
    bilheteriaInternacional: 655104504,
    sinopse:
      "O veterano piloto de rali Zhang Chi retorna às pistas para liderar uma nova equipe em uma competição internacional de altíssimo risco, misturando adrenalina e humor.",
    posterGradiente: "from-orange-500 via-red-700 to-slate-900",
  },
  {
    rank: 9,
    tituloPt: "Minions & Monstros",
    tituloOriginal: "Minions & Monsters",
    distribuidora: "Universal / Illumination",
    generoCompleto: "Animação",
    generoPrincipal: "Animação",
    anoLancamento: 2026,
    dataLancamento: "2026-07-01",
    diretor: "Pierre Coffin",
    orcamento: 95000000,
    bilheteriaMundial: 531187184,
    bilheteriaEua: 183171260,
    bilheteriaInternacional: 348015924,
    sinopse:
      "Em busca de um novo mestre para servir, os Minions invadem um estúdio de filmes de terror clássico dos anos 1950 e acabam libertando criaturas lendárias no mundo real.",
    posterGradiente: "from-yellow-400 via-amber-600 to-emerald-800",
  },
  {
    rank: 10,
    tituloPt: "Obsessão",
    tituloOriginal: "Obsession",
    distribuidora: "Focus Features / Universal",
    generoCompleto: "Terror / Suspense",
    generoPrincipal: "Terror",
    anoLancamento: 2026,
    dataLancamento: "2026-05-15",
    diretor: "Curry Barker",
    orcamento: 35000000,
    bilheteriaMundial: 524533258,
    bilheteriaEua: 263451715,
    bilheteriaInternacional: 261081543,
    sinopse:
      "Um jovem apaixonado recorre a um artefato misterioso para conquistar o amor de sua vida, mas o desejo realizado rapidamente se transforma em um pesadelo psicológico incontrolável.",
    posterGradiente: "from-red-700 via-rose-950 to-black",
  },
  {
    rank: 11,
    tituloPt: "Jogos Vorazes: Amanhecer na Colheita",
    tituloOriginal: "The Hunger Games: Sunrise on the Reaping",
    distribuidora: "Lionsgate",
    generoCompleto: "Ação / Distopia",
    generoPrincipal: "Ação",
    anoLancamento: 2026,
    dataLancamento: "2026-11-20",
    diretor: "Francis Lawrence",
    orcamento: 130000000,
    bilheteriaMundial: 430664549,
    bilheteriaEua: 243164549,
    bilheteriaInternacional: 187500000,
    sinopse:
      "Vinte e quatro anos antes de Katniss Everdeen, o jovem Haymitch Abernathy é sorteado para o 50º Massacre Quaternário — uma edição brutal com o dobro de tributos na arena.",
    posterGradiente: "from-amber-500 via-orange-700 to-zinc-900",
  },
  {
    rank: 12,
    tituloPt: "Resident Evil",
    tituloOriginal: "Resident Evil",
    distribuidora: "Sony / Columbia",
    generoCompleto: "Terror / Ação",
    generoPrincipal: "Terror",
    anoLancamento: 2026,
    dataLancamento: "2026-09-18",
    diretor: "Zach Cregger",
    orcamento: 80000000,
    bilheteriaMundial: 422655711,
    bilheteriaEua: 160933495,
    bilheteriaInternacional: 261722216,
    sinopse:
      "Um entregador solitário precisa atravessar uma Raccoon City em quarentena durante as primeiras horas de um surto biológico devastador, resgatando a atmosfera de sobrevivência da franquia.",
    posterGradiente: "from-emerald-700 via-slate-900 to-red-900",
  },
  {
    rank: 13,
    tituloPt: "Backrooms: Um Não-Lugar",
    tituloOriginal: "Backrooms",
    distribuidora: "A24",
    generoCompleto: "Terror / Ficção Científica",
    generoPrincipal: "Terror",
    anoLancamento: 2026,
    dataLancamento: "2026-05-29",
    diretor: "Kane Parsons",
    orcamento: 25000000,
    bilheteriaMundial: 400093512,
    bilheteriaEua: 197523512,
    bilheteriaInternacional: 202570000,
    sinopse:
      "Inspirado no fenômeno da internet, uma equipe de pesquisadores investiga uma anomalia dimensional que leva a um labirinto infinito de salas amarelas e corredores silenciosos.",
    posterGradiente: "from-yellow-600 via-amber-900 to-zinc-950",
  },
  {
    rank: 14,
    tituloPt: "Cara de Um, Focinho de Outro",
    tituloOriginal: "Hoppers",
    distribuidora: "Walt Disney / Pixar",
    generoCompleto: "Animação",
    generoPrincipal: "Animação",
    anoLancamento: 2026,
    dataLancamento: "2026-03-06",
    diretor: "Daniel Chong",
    orcamento: 150000000,
    bilheteriaMundial: 389686110,
    bilheteriaEua: 166010783,
    bilheteriaInternacional: 223675327,
    sinopse:
      "Uma jovem amante dos animais utiliza uma tecnologia experimental para transferir sua consciência para um castor robótico realista, infiltrando-se no reino animal para salvar um habitat.",
    posterGradiente: "from-teal-500 via-emerald-700 to-amber-700",
  },
  {
    rank: 15,
    tituloPt: "Star Wars: O Mandaloriano e Grogu",
    tituloOriginal: "Star Wars: The Mandalorian and Grogu",
    distribuidora: "Walt Disney",
    generoCompleto: "Ficção Científica / Aventura",
    generoPrincipal: "Ficção Científica",
    anoLancamento: 2026,
    dataLancamento: "2026-05-22",
    diretor: "Jon Favreau",
    orcamento: 175000000,
    bilheteriaMundial: 345838416,
    bilheteriaEua: 177730060,
    bilheteriaInternacional: 168108356,
    sinopse:
      "Din Djarin e seu aprendiz Grogu partem em uma missão cinematográfica pela Orla Exterior para desmantelar remanescentes do Império antes que uma nova guerra se espalhe pela galáxia.",
    posterGradiente: "from-slate-600 via-blue-900 to-amber-600",
  },
];

export const FILMES_2026: Filme[] = RAW_FILMES.map((filme) => ({
  ...filme,
  pctEua: (filme.bilheteriaEua / filme.bilheteriaMundial) * 100,
  pctInternacional:
    (filme.bilheteriaInternacional / filme.bilheteriaMundial) * 100,
}));
