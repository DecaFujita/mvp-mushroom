const categoricalOptions = {
  "cap-shape": { b: "Em forma de sino", c: "Cônico", x: "Convexo", f: "Plano", s: "Afundado", p: "Esférico", o: "Outro" },
  "cap-surface": { i: "Fibrosa", g: "Sulcada", d: "Seca", y: "Escamosa", s: "Lisa", h: "Brilhante", l: "Coriácea", k: "Sedosa", t: "Pegajosa", w: "Enrugada", e: "Carnosa" },
  "cap-color": { n: "Marrom", b: "Bege-palha", g: "Cinza", r: "Verde", p: "Rosa", u: "Roxa", e: "Vermelha", w: "Branca", y: "Amarela", l: "Azul", o: "Laranja", k: "Preta" },
  "does-bruise-or-bleed": { t: "Sim", f: "Não" },
  "gill-attachment": { a: "Aderente", x: "Adnexa", d: "Decorrente", e: "Livre", s: "Sinuosa", p: "Poros", f: "Ausente", "?": "Desconhecida" },
  "gill-spacing": { c: "Próximas", d: "Distantes", f: "Ausente" },
  "gill-color": { n: "Marrom", b: "Bege-palha", g: "Cinza", r: "Verde", p: "Rosa", u: "Roxa", e: "Vermelha", w: "Branca", y: "Amarela", l: "Azul", o: "Laranja", k: "Preta", f: "Ausente" },
  "stem-root": { b: "Bulbosa", s: "Inchada", c: "Em forma de clava", u: "Em forma de taça", e: "Uniforme", z: "Rizoformas", r: "Com raiz" },
  "stem-surface": { i: "Fibrosa", g: "Sulcada", d: "Seca", y: "Escamosa", s: "Lisa", h: "Brilhante", l: "Coriácea", k: "Sedosa", t: "Pegajosa", w: "Enrugada", e: "Carnosa", f: "Ausente" },
  "stem-color": { n: "Marrom", b: "Bege-palha", g: "Cinza", r: "Verde", p: "Rosa", u: "Roxa", e: "Vermelha", w: "Branca", y: "Amarela", l: "Azul", o: "Laranja", k: "Preta", f: "Ausente" },
  "veil-type": { p: "Parcial", u: "Universal" },
  "veil-color": { n: "Marrom", b: "Bege-palha", g: "Cinza", r: "Verde", p: "Rosa", u: "Roxa", e: "Vermelha", w: "Branca", y: "Amarela", l: "Azul", o: "Laranja", k: "Preta", f: "Ausente" },
  "has-ring": { t: "Sim", f: "Não" },
  "ring-type": { c: "Aracnoide", e: "Efêmero", r: "Alargado", g: "Estriado", l: "Grande", p: "Pendente", s: "Envolvente", z: "Em zona", y: "Escamoso", m: "Móvel", f: "Ausente", "?": "Desconhecido" },
  "spore-print-color": { n: "Marrom", b: "Bege-palha", g: "Cinza", r: "Verde", p: "Rosa", u: "Roxa", e: "Vermelha", w: "Branca", y: "Amarela", l: "Azul", o: "Laranja", k: "Preta" },
  habitat: { g: "Gramados", l: "Folhas", m: "Prados", p: "Caminhos", h: "Charnecas", u: "Urbano", w: "Resíduos", d: "Bosques" },
  season: { s: "Primavera", u: "Verão", a: "Outono", w: "Inverno" },
};

const numericFields = ["cap-diameter", "stem-height", "stem-width"];
const featureOrder = [
  "cap-diameter", "cap-shape", "cap-surface", "cap-color", "does-bruise-or-bleed",
  "gill-attachment", "gill-spacing", "gill-color", "stem-height", "stem-width",
  "stem-root", "stem-surface", "stem-color", "veil-type", "veil-color", "has-ring",
  "ring-type", "spore-print-color", "habitat", "season",
];
const descriptions = {
  "cap-diameter": "Diâmetro do chapéu (cm)", "cap-shape": "Formato do chapéu", "cap-surface": "Superfície do chapéu",
  "cap-color": "Cor do chapéu", "does-bruise-or-bleed": "Machuca ou sangra", "gill-attachment": "Inserção das lamelas",
  "gill-spacing": "Espaçamento das lamelas", "gill-color": "Cor das lamelas", "stem-height": "Altura do caule (cm)",
  "stem-width": "Largura do caule (mm)", "stem-root": "Raiz do caule", "stem-surface": "Superfície do caule",
  "stem-color": "Cor do caule", "veil-type": "Tipo de véu", "veil-color": "Cor do véu", "has-ring": "Possui anel",
  "ring-type": "Tipo de anel", "spore-print-color": "Cor da impressão de esporos", habitat: "Habitat", season: "Estação",
};

const form = document.querySelector("#prediction-form");
const fields = document.querySelector("#fields");
const result = document.querySelector("#result");
const button = document.querySelector("#submit-button");

for (const name of featureOrder) {
  const label = document.createElement("label");
  label.htmlFor = `field-${name}`;
  label.append(document.createTextNode(descriptions[name]));
  let input;
  if (numericFields.includes(name)) {
    input = document.createElement("input");
    input.type = "number";
    input.step = "any";
    input.min = "0";
    input.placeholder = "Informe um valor";
  } else {
    input = document.createElement("select");
    const placeholder = new Option("Selecione", "");
    input.add(placeholder);
    for (const [value, description] of Object.entries(categoricalOptions[name])) {
      input.add(new Option(description, value));
    }
    input.add(new Option("Não informado", "__missing__"));
  }
  input.id = `field-${name}`;
  input.name = name;
  input.required = true;
  label.append(input);
  fields.append(label);
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  result.hidden = true;
  result.classList.remove("error");
  button.disabled = true;
  button.textContent = "Classificando…";
  const data = Object.fromEntries(new FormData(form).entries());
  try {
    const response = await fetch("/api/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const body = await response.json();
    if (!response.ok) throw new Error(body.error || "Não foi possível obter a previsão.");
    result.textContent = `Previsão do modelo: ${body.label}.`;
  } catch (error) {
    result.classList.add("error");
    result.textContent = error.message;
  } finally {
    result.hidden = false;
    button.disabled = false;
    button.textContent = "Classificar";
  }
});
