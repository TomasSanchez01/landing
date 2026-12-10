import "server-only";
import { getDb } from "@/lib/firebase-admin";
import type {
  CapofingerClub,
  CapofingerClubQuestion,
  CapofingerQuestion,
} from "@/lib/capofinger-types";

const COLLECTION = "settings";
const DOC_ID = "capofinger";

// Preguntas con las que arranca el juego la primera vez (antes de guardar nada
// desde el admin). Una vez que se guarda por primera vez desde /admin/capofinger,
// la lista completa (con ediciones y borrados incluidos) pasa a vivir en Firestore.
export const DEFAULT_QUESTIONS: CapofingerQuestion[] = [
  {question: "¿Cuántos Mundiales ganó Argentina?", correct: "3", wrong1: "2", wrong2: "4", difficulty: "f"},
  {question: "¿En qué país se jugó el Mundial 2022?", correct: "Qatar", wrong1: "Arabia Saudita", wrong2: "Emiratos Árabes", difficulty: "f"},
  {question: "¿Quién es el máximo goleador de la historia de los Mundiales?", correct: "Miroslav Klose", wrong1: "Ronaldo Nazário", wrong2: "Pelé", difficulty: "d"},
  {question: "¿En qué año ganó Argentina su primer Mundial?", correct: "1978", wrong1: "1986", wrong2: "1974", difficulty: "m"},
  {question: "¿Qué país ganó el primer Mundial, en 1930?", correct: "Uruguay", wrong1: "Argentina", wrong2: "Brasil", difficulty: "d"},
  {question: "¿Contra qué selección fue el gol del siglo de Maradona?", correct: "Inglaterra", wrong1: "Alemania", wrong2: "Bélgica", difficulty: "m"},
  {question: "¿En qué estadio se jugó la final del Mundial 2022?", correct: "Lusail", wrong1: "Al Bayt", wrong2: "Khalifa", difficulty: "d"},
  {question: "¿Cuántas Copas Libertadores ganó Independiente?", correct: "7", wrong1: "5", wrong2: "9", difficulty: "d"},
  {question: "¿Cuántos minutos dura un partido sin alargue?", correct: "90", wrong1: "80", wrong2: "100", difficulty: "f"},
  {question: "¿Quién fue el DT campeón del mundo en 1986?", correct: "Carlos Bilardo", wrong1: "César Menotti", wrong2: "Marcelo Bielsa", difficulty: "m"},
  {question: "¿Quién fue el DT campeón del mundo en 1978?", correct: "César Menotti", wrong1: "Carlos Bilardo", wrong2: "José Pekerman", difficulty: "m"},
  {question: "¿Quién fue el DT campeón del mundo en 2022?", correct: "Lionel Scaloni", wrong1: "Jorge Sampaoli", wrong2: "Alfio Basile", difficulty: "f"},
  {question: "¿Cuántas Champions League ganó Messi?", correct: "4", wrong1: "3", wrong2: "5", difficulty: "d"},
  {question: "¿Quién tiene más Balones de Oro?", correct: "Lionel Messi", wrong1: "Cristiano Ronaldo", wrong2: "Johan Cruyff", difficulty: "f"},
  {question: "¿Cuántos Mundiales ganó Brasil?", correct: "5", wrong1: "4", wrong2: "6", difficulty: "m"},
  {question: "¿Quién convirtió el gol de la \"Mano de Dios\"?", correct: "Diego Maradona", wrong1: "Jorge Valdano", wrong2: "Claudio Caniggia", difficulty: "m"},
  {question: "¿Quién marcó el gol del triunfo en la final de 1986?", correct: "Burruchaga", wrong1: "Valdano", wrong2: "Maradona", difficulty: "d"},
  {question: "¿Contra quién ganó Argentina la final de 2022?", correct: "Francia", wrong1: "Croacia", wrong2: "Países Bajos", difficulty: "f"},
  {question: "¿Cuál es el apodo de la selección de Uruguay?", correct: "La Celeste", wrong1: "La Roja", wrong2: "La Canarinha", difficulty: "m"},
  {question: "¿Cuánto mide de ancho un arco reglamentario?", correct: "7,32 m", wrong1: "6,32 m", wrong2: "8,32 m", difficulty: "d"},
  {question: "¿Cuántos puntos da una victoria?", correct: "3", wrong1: "2", wrong2: "4", difficulty: "f"},
  {question: "¿De qué color es la tarjeta que expulsa?", correct: "Roja", wrong1: "Amarilla", wrong2: "Azul", difficulty: "f"},
  {question: "¿Cuál es el apodo de Boca Juniors?", correct: "Xeneize", wrong1: "Millonario", wrong2: "Pincharrata", difficulty: "m"},
  {question: "¿En qué ciudad nació Lionel Messi?", correct: "Rosario", wrong1: "Buenos Aires", wrong2: "Córdoba", difficulty: "f"},
  {question: "¿Qué club juega en el Coloso del Parque?", correct: "Newell's", wrong1: "Rosario Central", wrong2: "Racing", difficulty: "m"},
  {question: "¿Cuántos goles hizo Messi en el Mundial 2022?", correct: "7", wrong1: "5", wrong2: "9", difficulty: "m"},
  {question: "¿Quién ganó el Mundial 2018?", correct: "Francia", wrong1: "Croacia", wrong2: "Bélgica", difficulty: "f"},
  {question: "¿Cuál es el apodo de Diego Maradona?", correct: "El Pibe de Oro", wrong1: "El Fenómeno", wrong2: "El Kaiser", difficulty: "f"},
  {question: "¿Cuántos Mundiales ganó Alemania?", correct: "4", wrong1: "3", wrong2: "5", difficulty: "d"},
  {question: "¿En qué país se juega la Premier League?", correct: "Inglaterra", wrong1: "España", wrong2: "Italia", difficulty: "f"},
  {question: "¿Cuántos jugadores tiene cada equipo en cancha?", correct: "11", wrong1: "9", wrong2: "10", difficulty: "f"},
  {question: "¿Quién ganó la Copa América 2021?", correct: "Argentina", wrong1: "Brasil", wrong2: "Uruguay", difficulty: "f"},
  {question: "¿Quién ganó el Mundial 2014?", correct: "Alemania", wrong1: "Argentina", wrong2: "Países Bajos", difficulty: "m"},
  {question: "¿En qué país se jugó el Mundial 1986?", correct: "México", wrong1: "España", wrong2: "Italia", difficulty: "m"},
  {question: "¿Quién fue el goleador del Mundial 1986?", correct: "Gary Lineker", wrong1: "Diego Maradona", wrong2: "Jorge Valdano", difficulty: "d"},
  {question: "¿Cuántos goles hizo Maradona en el Mundial 1986?", correct: "5", wrong1: "6", wrong2: "4", difficulty: "d"},
  {question: "¿En qué año se fundó la FIFA?", correct: "1904", wrong1: "1900", wrong2: "1930", difficulty: "d"},
  {question: "¿En qué estadio se jugó la final del Mundial 1930?", correct: "Estadio Centenario", wrong1: "Maracaná", wrong2: "Azteca", difficulty: "d"},
  {question: "¿Cuántos Mundiales ganó Italia?", correct: "4", wrong1: "3", wrong2: "5", difficulty: "d"},
];

// Clubes con los que arranca el juego (los colores son los del tema de la V2).
export const DEFAULT_CLUBS: CapofingerClub[] = [
  { id: "river", name: "River", color1: "#d3202b", color2: "#ffffff" },
  { id: "boca", name: "Boca", color1: "#0b3a8f", color2: "#f4c20d" },
  { id: "central", name: "Central", color1: "#0b3a8f", color2: "#f4c20d" },
  { id: "newells", name: "Newell's", color1: "#c4161c", color2: "#151515" },
  { id: "estudiantes", name: "Estudiantes", color1: "#d3202b", color2: "#ffffff" },
  { id: "gimnasia", name: "Gimnasia", color1: "#1c4aa3", color2: "#ffffff" },
  { id: "talleres", name: "Talleres", color1: "#1c4aa3", color2: "#ffffff" },
  { id: "belgrano", name: "Belgrano", color1: "#59b4e8", color2: "#ffffff" },
];

// Preguntas de cada club (modo "Elegí tu club"). Igual que las generales: hasta que
// se guardan desde el admin, el juego usa estas.
export const DEFAULT_CLUB_QUESTIONS: CapofingerClubQuestion[] = [
  {club: "river", difficulty: "f", question: "¿Cuál es el apodo de River?", correct: "Millonario", wrong1: "Xeneize", wrong2: "Pincharrata"},
  {club: "river", difficulty: "f", question: "¿Cómo se llama el estadio de River?", correct: "Monumental", wrong1: "La Bombonera", wrong2: "Gigante de Arroyito"},
  {club: "river", difficulty: "m", question: "¿Cuántas Copas Libertadores ganó River?", correct: "4", wrong1: "3", wrong2: "5"},
  {club: "river", difficulty: "m", question: "¿En qué barrio está el Monumental?", correct: "Núñez", wrong1: "Palermo", wrong2: "La Boca"},
  {club: "river", difficulty: "m", question: "¿Quién dirigió a River en las Libertadores de 2015 y 2018?", correct: "Marcelo Gallardo", wrong1: "Ramón Díaz", wrong2: "Jorge Almirón"},
  {club: "river", difficulty: "d", question: "¿En qué estadio se jugó la final de la Libertadores 2018?", correct: "Santiago Bernabéu", wrong1: "Wanda Metropolitano", wrong2: "Camp Nou"},
  {club: "river", difficulty: "d", question: "¿Quién es el máximo goleador histórico de River?", correct: "Ángel Labruna", wrong1: "Enzo Francescoli", wrong2: "Oscar Más"},
  {club: "river", difficulty: "d", question: "¿A quién ganó River la Intercontinental 1986?", correct: "Steaua Bucarest", wrong1: "Juventus", wrong2: "Milan"},
  {club: "river", difficulty: "d", question: "¿En qué año se fundó River?", correct: "1901", wrong1: "1905", wrong2: "1899"},
  {club: "boca", difficulty: "f", question: "¿Cómo se llama el estadio de Boca?", correct: "La Bombonera", wrong1: "Monumental", wrong2: "Gigante de Arroyito"},
  {club: "boca", difficulty: "f", question: "¿En qué barrio nació Boca?", correct: "La Boca", wrong1: "Núñez", wrong2: "Avellaneda"},
  {club: "boca", difficulty: "f", question: "¿Qué número usaba Riquelme?", correct: "10", wrong1: "9", wrong2: "5"},
  {club: "boca", difficulty: "m", question: "¿Cuántas Copas Libertadores ganó Boca?", correct: "6", wrong1: "4", wrong2: "7"},
  {club: "boca", difficulty: "m", question: "¿Quién es el máximo goleador histórico de Boca?", correct: "Martín Palermo", wrong1: "Roberto Cherro", wrong2: "Carlos Tevez"},
  {club: "boca", difficulty: "m", question: "¿En qué año se fundó Boca?", correct: "1905", wrong1: "1901", wrong2: "1908"},
  {club: "boca", difficulty: "d", question: "¿Quién hizo los dos goles ante el Real Madrid en la Intercontinental 2000?", correct: "Martín Palermo", wrong1: "Guillermo Barros Schelotto", wrong2: "Marcelo Delgado"},
  {club: "boca", difficulty: "d", question: "¿De qué bandera dice la leyenda que vienen el azul y el oro?", correct: "De un barco sueco", wrong1: "De un barco inglés", wrong2: "De un barco italiano"},
  {club: "central", difficulty: "f", question: "¿Cuál es el apodo de Central?", correct: "Canalla", wrong1: "Leproso", wrong2: "Pirata"},
  {club: "central", difficulty: "f", question: "¿Cómo se llama el estadio de Central?", correct: "Gigante de Arroyito", wrong1: "Coloso del Parque", wrong2: "Monumental"},
  {club: "central", difficulty: "f", question: "¿Cuál es el gran clásico rival de Central?", correct: "Newell's", wrong1: "Boca", wrong2: "Talleres"},
  {club: "central", difficulty: "m", question: "¿Qué copa internacional ganó Central en 1995?", correct: "Copa Conmebol", wrong1: "Copa Libertadores", wrong2: "Supercopa"},
  {club: "central", difficulty: "m", question: "¿Qué campeón del mundo jugó en Central entre 1973 y 1976?", correct: "Mario Kempes", wrong1: "Diego Maradona", wrong2: "Gabriel Batistuta"},
  {club: "central", difficulty: "d", question: "¿En qué año se fundó Central?", correct: "1889", wrong1: "1903", wrong2: "1905"},
  {club: "central", difficulty: "d", question: "¿Con qué nombre se fundó Central?", correct: "Central Argentine Railway Athletic Club", wrong1: "Club Atlético Rosario", wrong2: "Gimnasia de Rosario"},
  {club: "central", difficulty: "d", question: "¿Quién dirigió a Central en los títulos de 1971 y 1973?", correct: "Ángel Labruna", wrong1: "Carlos Bilardo", wrong2: "Marcelo Bielsa"},
  {club: "newells", difficulty: "f", question: "¿Cuál es el apodo de Newell's?", correct: "Leproso", wrong1: "Canalla", wrong2: "Lobo"},
  {club: "newells", difficulty: "f", question: "¿Qué colores tiene Newell's?", correct: "Rojo y negro", wrong1: "Azul y amarillo", wrong2: "Rojo y blanco"},
  {club: "newells", difficulty: "m", question: "¿Cómo se llama el estadio de Newell's?", correct: "Coloso del Parque", wrong1: "Gigante de Arroyito", wrong2: "Monumental"},
  {club: "newells", difficulty: "m", question: "¿Qué crack surgió en las inferiores de Newell's?", correct: "Lionel Messi", wrong1: "Mario Kempes", wrong2: "Ángel Di María"},
  {club: "newells", difficulty: "m", question: "¿Qué crack jugó en Newell's en 1993?", correct: "Diego Maradona", wrong1: "Mario Kempes", wrong2: "Juan Román Riquelme"},
  {club: "newells", difficulty: "d", question: "¿De quién toma el nombre el club?", correct: "Isaac Newell", wrong1: "Marcelo Bielsa", wrong2: "Gerardo Martino"},
  {club: "newells", difficulty: "d", question: "¿Cuántas finales de Libertadores perdió Newell's?", correct: "2", wrong1: "1", wrong2: "3"},
  {club: "newells", difficulty: "d", question: "¿Quién dirigió a Newell's campeón en 1990-91?", correct: "Marcelo Bielsa", wrong1: "Gerardo Martino", wrong2: "Jorge Griffa"},
  {club: "estudiantes", difficulty: "f", question: "¿Cuál es el apodo de Estudiantes?", correct: "Pincharrata", wrong1: "Lobo", wrong2: "Gaucho"},
  {club: "estudiantes", difficulty: "f", question: "¿De qué ciudad es Estudiantes?", correct: "La Plata", wrong1: "Mar del Plata", wrong2: "Rosario"},
  {club: "estudiantes", difficulty: "m", question: "¿Cuántas Copas Libertadores ganó Estudiantes?", correct: "4", wrong1: "3", wrong2: "5"},
  {club: "estudiantes", difficulty: "m", question: "¿Quién fue el capitán de Estudiantes campeón en 2009?", correct: "Juan Sebastián Verón", wrong1: "Martín Palermo", wrong2: "Mariano Pavone"},
  {club: "estudiantes", difficulty: "m", question: "¿Quién dirigió a Estudiantes campeón de la Libertadores 2009?", correct: "Alejandro Sabella", wrong1: "Marcelo Bielsa", wrong2: "Diego Simeone"},
  {club: "estudiantes", difficulty: "d", question: "¿A qué equipo inglés ganó la Intercontinental 1968?", correct: "Manchester United", wrong1: "Liverpool", wrong2: "Arsenal"},
  {club: "estudiantes", difficulty: "d", question: "¿Quién dirigió a Estudiantes en las 3 Libertadores seguidas (1968-70)?", correct: "Osvaldo Zubeldía", wrong1: "Carlos Bilardo", wrong2: "Juan Carlos Lorenzo"},
  {club: "estudiantes", difficulty: "d", question: "¿En qué año se fundó Estudiantes?", correct: "1905", wrong1: "1887", wrong2: "1913"},
  {club: "gimnasia", difficulty: "f", question: "¿Cuál es el apodo de Gimnasia?", correct: "El Lobo", wrong1: "El Pirata", wrong2: "El Matador"},
  {club: "gimnasia", difficulty: "f", question: "¿Cuál es el clásico rival de Gimnasia?", correct: "Estudiantes", wrong1: "Central", wrong2: "Belgrano"},
  {club: "gimnasia", difficulty: "m", question: "¿Cómo se llama el estadio de Gimnasia?", correct: "El Bosque", wrong1: "La Bombonera", wrong2: "Monumental"},
  {club: "gimnasia", difficulty: "m", question: "¿Qué colores tiene Gimnasia?", correct: "Azul y blanco", wrong1: "Rojo y blanco", wrong2: "Celeste y amarillo"},
  {club: "gimnasia", difficulty: "m", question: "¿Quién dirigió a Gimnasia en 2019?", correct: "Diego Maradona", wrong1: "Marcelo Bielsa", wrong2: "Diego Simeone"},
  {club: "gimnasia", difficulty: "d", question: "¿En qué año se fundó Gimnasia?", correct: "1887", wrong1: "1905", wrong2: "1901"},
  {club: "gimnasia", difficulty: "d", question: "¿Cuál es el nombre oficial del estadio de Gimnasia?", correct: "Juan Carmelo Zerillo", wrong1: "Jorge Luis Hirschi", wrong2: "Marcelo Bielsa"},
  {club: "talleres", difficulty: "f", question: "¿Cuál es el apodo de Talleres?", correct: "La T", wrong1: "El Pirata", wrong2: "El Lobo"},
  {club: "talleres", difficulty: "f", question: "¿En qué ciudad juega Talleres?", correct: "Córdoba", wrong1: "Rosario", wrong2: "Mendoza"},
  {club: "talleres", difficulty: "m", question: "¿Cuál es el clásico rival de Talleres?", correct: "Belgrano", wrong1: "Instituto", wrong2: "Racing de Córdoba"},
  {club: "talleres", difficulty: "m", question: "¿Qué colores tiene Talleres?", correct: "Azul y blanco", wrong1: "Celeste y blanco", wrong2: "Rojo y negro"},
  {club: "talleres", difficulty: "d", question: "¿Qué copa internacional ganó Talleres en 1999?", correct: "Copa Conmebol", wrong1: "Copa Libertadores", wrong2: "Copa Mercosur"},
  {club: "talleres", difficulty: "d", question: "¿De dónde nace el club?", correct: "De los talleres ferroviarios", wrong1: "De una escuela", wrong2: "De un frigorífico"},
  {club: "talleres", difficulty: "d", question: "¿En qué año se fundó Talleres?", correct: "1913", wrong1: "1905", wrong2: "1887"},
  {club: "belgrano", difficulty: "f", question: "¿Cuál es el apodo de Belgrano?", correct: "El Pirata", wrong1: "El Matador", wrong2: "El Lobo"},
  {club: "belgrano", difficulty: "f", question: "¿Qué color identifica a Belgrano?", correct: "Celeste", wrong1: "Rojo y negro", wrong2: "Azul y blanco"},
  {club: "belgrano", difficulty: "m", question: "¿A qué grande ganó Belgrano la promoción de 2011?", correct: "River", wrong1: "Boca", wrong2: "Independiente"},
  {club: "belgrano", difficulty: "m", question: "¿En qué barrio de Córdoba está Belgrano?", correct: "Alberdi", wrong1: "Güemes", wrong2: "Jardín"},
  {club: "belgrano", difficulty: "m", question: "¿A qué prócer homenajea el nombre del club?", correct: "Manuel Belgrano", wrong1: "José de San Martín", wrong2: "Domingo Sarmiento"},
  {club: "belgrano", difficulty: "d", question: "¿Cómo se llama el estadio de Belgrano?", correct: "Julio César Villagra", wrong1: "Mario Kempes", wrong2: "Monumental"},
  {club: "belgrano", difficulty: "d", question: "¿En qué año se fundó Belgrano?", correct: "1905", wrong1: "1913", wrong2: "1887"},
  {club: "river", difficulty: "d", question: "¿Quién hizo el 2-1 de River en el alargue de la final 2018?", correct: "Juan Fernando Quintero", wrong1: "Lucas Pratto", wrong2: "Ignacio Scocco"},
  {club: "river", difficulty: "d", question: "¿A quién ganó River la final de la Libertadores 1996?", correct: "América de Cali", wrong1: "Cruzeiro", wrong2: "Atlético Nacional"},
  {club: "river", difficulty: "d", question: "¿Quién dirigió a River en la Libertadores de 1986?", correct: "Héctor Veira", wrong1: "Ramón Díaz", wrong2: "Daniel Passarella"},
  {club: "river", difficulty: "d", question: "¿A quién ganó River la Copa Sudamericana 2014?", correct: "Atlético Nacional", wrong1: "Boca", wrong2: "Cruzeiro"},
  {club: "river", difficulty: "m", question: "¿En qué año descendió River?", correct: "2011", wrong1: "2009", wrong2: "2013"},
  {club: "boca", difficulty: "d", question: "¿A quién ganó Boca la final de la Libertadores 2007?", correct: "Gremio", wrong1: "Santos", wrong2: "Cruzeiro"},
  {club: "boca", difficulty: "d", question: "¿A quién ganó Boca la final de la Libertadores 2003?", correct: "Santos", wrong1: "Gremio", wrong2: "Cruzeiro"},
  {club: "boca", difficulty: "d", question: "¿Quién dirigió a Boca en las Libertadores 2000 y 2001?", correct: "Carlos Bianchi", wrong1: "Miguel Russo", wrong2: "Alfio Basile"},
  {club: "boca", difficulty: "d", question: "¿Cuántas Copas Intercontinentales ganó Boca?", correct: "3", wrong1: "2", wrong2: "4"},
  {club: "boca", difficulty: "m", question: "¿A quién ganó Boca la primera Libertadores, en 1977?", correct: "Cruzeiro", wrong1: "Peñarol", wrong2: "Olimpia"},
  {club: "central", difficulty: "d", question: "¿A quién ganó Central la Copa Conmebol 1995?", correct: "Atlético Mineiro", wrong1: "Atlético Nacional", wrong2: "Cruzeiro"},
  {club: "newells", difficulty: "d", question: "¿Contra quién perdió Newell's la final de la Libertadores 1992?", correct: "São Paulo", wrong1: "Nacional", wrong2: "Olimpia"},
  {club: "newells", difficulty: "d", question: "¿De qué país era Isaac Newell?", correct: "Inglaterra", wrong1: "Escocia", wrong2: "Gales"},
  {club: "estudiantes", difficulty: "d", question: "¿A quién ganó Estudiantes la final de la Libertadores 1968?", correct: "Palmeiras", wrong1: "Nacional", wrong2: "Peñarol"},
  {club: "estudiantes", difficulty: "d", question: "¿A quién ganó Estudiantes la final de la Libertadores 2009?", correct: "Cruzeiro", wrong1: "Gremio", wrong2: "Santos"},
  {club: "talleres", difficulty: "d", question: "¿A qué equipo mexicano ganó Talleres la Copa Conmebol 1999?", correct: "Club América", wrong1: "Chivas", wrong2: "Pumas"},
  {club: "river", difficulty: "d", question: "¿En qué año se inauguró oficialmente el Monumental?", correct: "1938", wrong1: "1935", wrong2: "1940"},
  {club: "river", difficulty: "d", question: "¿Quién hizo el gol de River en la final de la Libertadores 1986 ante América de Cali?", correct: "Juan Gilberto Funes", wrong1: "Antonio Alzamendi", wrong2: "Norberto Alonso"},
  {club: "river", difficulty: "d", question: "¿Quién es el jugador con más partidos oficiales en River?", correct: "Amadeo Carrizo", wrong1: "Reinaldo Merlo", wrong2: "Leonardo Astrada"},
  {club: "river", difficulty: "d", question: "¿En qué año ganó River su primer título profesional?", correct: "1932", wrong1: "1931", wrong2: "1936"},
  {club: "river", difficulty: "d", question: "¿Cómo fue el partido de ida de la final de la Libertadores 2015 ante Tigres?", correct: "0-0", wrong1: "1-1", wrong2: "0-1"},
  {club: "river", difficulty: "d", question: "¿Quién hizo el tercer gol de River en la final de 2018 en Madrid?", correct: "Gonzalo \"Pity\" Martínez", wrong1: "Lucas Pratto", wrong2: "Juan Fernando Quintero"},
  {club: "river", difficulty: "d", question: "¿Cuántos campeonatos ganó \"La Máquina\" entre 1941 y 1947?", correct: "4", wrong1: "3", wrong2: "5"},
  {club: "river", difficulty: "d", question: "¿Quién dirigió a River en el título de 1975 que cortó 18 años sin campeonatos?", correct: "Ángel Labruna", wrong1: "César Luis Menotti", wrong2: "Vladislao Cap"},
  {club: "river", difficulty: "d", question: "¿Quién hizo el gol de Juventus a River en la Intercontinental 1996?", correct: "Alessandro Del Piero", wrong1: "Zinedine Zidane", wrong2: "Christian Vieri"},
  {club: "boca", difficulty: "d", question: "¿En qué año se inauguró La Bombonera?", correct: "1940", wrong1: "1938", wrong2: "1942"},
  {club: "boca", difficulty: "d", question: "¿Contra quién jugó Boca su primera final de Libertadores, en 1963?", correct: "Santos", wrong1: "Peñarol", wrong2: "Independiente"},
  {club: "boca", difficulty: "d", question: "¿En qué año ganó Boca su primer título profesional?", correct: "1931", wrong1: "1934", wrong2: "1935"},
  {club: "boca", difficulty: "d", question: "¿Qué arquero atajó los penales ante Palmeiras en la final de la Libertadores 2000?", correct: "Óscar Córdoba", wrong1: "Roberto Abbondanzieri", wrong2: "Mauricio Caranta"},
  {club: "boca", difficulty: "d", question: "¿Cuántos partidos invicto acumuló Boca de Bianchi entre 1998 y 1999?", correct: "40", wrong1: "32", wrong2: "36"},
  {club: "boca", difficulty: "d", question: "¿A quién perdió Boca la Intercontinental 2001?", correct: "Bayern Múnich", wrong1: "Real Madrid", wrong2: "Liverpool"},
  {club: "boca", difficulty: "d", question: "¿En qué año volvió Maradona a Boca?", correct: "1995", wrong1: "1993", wrong2: "1996"},
  {club: "central", difficulty: "d", question: "¿En qué año se inauguró el Gigante de Arroyito?", correct: "1926", wrong1: "1929", wrong2: "1932"},
  {club: "central", difficulty: "d", question: "¿Quién hizo el gol de \"palomita\" a Newell's en las semifinales del Nacional 1971?", correct: "Aldo Poy", wrong1: "Carlos Aimar", wrong2: "Ramón Bóveda"},
  {club: "central", difficulty: "d", question: "¿En qué año ganó Central su primer campeonato de Primera?", correct: "1971", wrong1: "1973", wrong2: "1980"},
  {club: "central", difficulty: "d", question: "¿Quién dirigió a Central campeón en 1986-87, recién ascendido?", correct: "Ángel Tulio Zof", wrong1: "Carlos Griguol", wrong2: "Pedro Marchetta"},
  {club: "central", difficulty: "d", question: "¿A quién ganó Central la final de la Copa Conmebol 1995?", correct: "Atlético Mineiro", wrong1: "São Paulo", wrong2: "Cruzeiro"},
];

export interface CapofingerSettings {
  questions: CapofingerQuestion[];
  clubs: CapofingerClub[];
  clubQuestions: CapofingerClubQuestion[];
}

const DEFAULT_SETTINGS: CapofingerSettings = {
  questions: DEFAULT_QUESTIONS,
  clubs: DEFAULT_CLUBS,
  clubQuestions: DEFAULT_CLUB_QUESTIONS,
};

export async function getCapofingerSettings(): Promise<CapofingerSettings> {
  const doc = await getDb().collection(COLLECTION).doc(DOC_ID).get();
  if (!doc.exists) return DEFAULT_SETTINGS;
  const data = doc.data() as Partial<CapofingerSettings>;
  return {
    questions: data.questions ?? DEFAULT_QUESTIONS,
    clubs: data.clubs?.length ? data.clubs : DEFAULT_CLUBS,
    // Las preguntas de clubes guardadas antes de que existieran los ids usaban la
    // posición del club (0 = River, 1 = Boca, ...).
    clubQuestions: (data.clubQuestions ?? DEFAULT_CLUB_QUESTIONS).map((q) =>
      typeof (q.club as unknown) === "number"
        ? { ...q, club: DEFAULT_CLUBS[q.club as unknown as number]?.id ?? "" }
        : q
    ),
  };
}

export async function saveCapofingerSettings(settings: Partial<CapofingerSettings>): Promise<void> {
  // merge para no pisar las consignas viejas (dares) que quedaron en el documento.
  await getDb().collection(COLLECTION).doc(DOC_ID).set(settings, { merge: true });
}
