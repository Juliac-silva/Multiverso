const fs = require('fs');
const path = require('path');

const caminhosPossiveis = [
  path.join(__dirname, '../data/nerd_universe_clean.json'), 
  path.join(__dirname, '../nerd_universe_clean.json'),     
  path.join(__dirname, 'nerd_universe_clean.json')         
]; 

let cleanDataPath = null; 

for (const caminho of caminhosPossiveis) {
  if (fs.existsSync(caminho)) {
    cleanDataPath = caminho;
    break;
  }
}

if (!cleanDataPath) {
  console.error("❌ Erro: O arquivo 'nerd_universe_clean.json' não foi encontrado!");
  console.log("Caminhos que o script testou:");
  caminhosPossiveis.forEach(c => console.log(`  - ${c}`));
  console.log("\n💡 Dica: Certifique-se de colocar o arquivo 'nerd_universe_clean.json' dentro da sua pasta 'data' ou na raiz do projeto.");
  process.exit(1);
}

console.log(`📖 Arquivo encontrado com sucesso em: ${cleanDataPath}`);
const rawData = fs.readFileSync(cleanDataPath, 'utf-8');
const cleanCharacters = JSON.parse(rawData);

const universesMap = new Map();
const speciesMap = new Map();

const universes = [];
const species = [];
const characters = [];
const equipment = [];
const movies = [];

let universeIdCounter = 1;
let speciesIdCounter = 1;
let equipmentIdCounter = 1;
let movieIdCounter = 1;

cleanCharacters.forEach((char) => {
  
  let universeId;
  if (!universesMap.has(char.universe)) {
    universeId = universeIdCounter++;
    universesMap.set(char.universe, universeId);
    universes.push({
      _id: universeId,
      name: char.universe,
      type: "Desconhecido", 
      origin: "Desconhecida"
    });
  } else {
    universeId = universesMap.get(char.universe);
  }

  let speciesId;
  const speciesName = char.species || "Desconhecida";
  if (!speciesMap.has(speciesName)) {
    speciesId = speciesIdCounter++;
    speciesMap.set(speciesName, speciesId);
    species.push({
      _id: speciesId,
      name: speciesName,
      description: `Entidade biológica ou sintética do tipo ${speciesName}`
    });
  } else {
    speciesId = speciesMap.get(speciesName);
  }

  if (char.equipment && Array.isArray(char.equipment)) {
    char.equipment.forEach((item) => {
      equipment.push({
        _id: equipmentIdCounter++,
        character_id: char._id, 
        name: item
      });
    });
  }

  if (char.movies && Array.isArray(char.movies)) {
    char.movies.forEach((movieName) => {
      if (movieName && movieName.toLowerCase() !== "n/a") {
        movies.push({
          _id: movieIdCounter++,
          character_id: char._id, 
          title: movieName
        });
      }
    });
  }

  characters.push({
    _id: char._id,
    name: char.name,
    alias: char.alias,
    universe_id: universeId,   
    species_id: speciesId,    
    power_level: char.power_level,
    debut_year: char.debut_year
  });
});

const outputDir = path.join(__dirname, '../data/normalized');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

fs.writeFileSync(path.join(outputDir, 'characters.json'), JSON.stringify(characters, null, 2));
fs.writeFileSync(path.join(outputDir, 'universes.json'), JSON.stringify(universes, null, 2));
fs.writeFileSync(path.join(outputDir, 'species.json'), JSON.stringify(species, null, 2));
fs.writeFileSync(path.join(outputDir, 'equipment.json'), JSON.stringify(equipment, null, 2));
fs.writeFileSync(path.join(outputDir, 'movies.json'), JSON.stringify(movies, null, 2));

console.log('\n🚀 Etapa 2: Multiverso Normalizado com Sucesso!');
console.log(`📂 Arquivos salvos na pasta: data/normalized/`);
console.log(`📊 Estatísticas: ${characters.length} Personagens | ${universes.length} Universos | ${species.length} Espécies.`);