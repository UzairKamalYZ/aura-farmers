# Source for src/data/questions/*.json. Edit here or edit the JSON directly.
# Run: python3 content-src/build_questions.py
import json, os
OUT = os.path.join(os.path.dirname(__file__), '..', 'src', 'data', 'questions')

def q(cat, n, sub, diff, text, options, answer, expl, hint=None, image=None, audio=None, tags=None):
    assert answer in options and len(set(options)) == len(options), (cat, n, text)
    return {"id": f"{cat}_{n:03d}", "category": cat, "subcategory": sub, "difficulty": diff, "type": "multiple-choice",
            "question": text, "image": image, "audio": audio, "options": options, "correctAnswer": answer,
            "explanation": expl, "hint": hint, "weight": 1, "language": "en", "tags": tags or [sub],
            "active": True, "bonusEligible": True, "source": None}

def emoji(e): return {"type": "emoji", "value": e}

F = 'football'
football = [
 (F,'world_cup','easy','Which country won the 2022 FIFA World Cup?',['France','Argentina','Brazil','Germany'],'Argentina','Argentina won the 2022 World Cup in Qatar, beating France on penalties in an exciting final.','The winning team is from South America.'),
 (F,'rules','easy','How many players does each team have on the pitch at the start of a match?',['9','10','11','12'],'11','Each team starts with 11 players: 10 outfield players and 1 goalkeeper.','Count the goalkeeper too!'),
 (F,'rules','easy','How long is a normal professional football match, not counting extra time?',['60 minutes','80 minutes','90 minutes','120 minutes'],'90 minutes','A match has two halves of 45 minutes each, so 90 minutes in total.','Two halves of 45 minutes.'),
 (F,'rules','easy','Which player may touch the ball with their hands inside their own penalty area?',['The goalkeeper','The captain','The striker','The defender'],'The goalkeeper','Only the goalkeeper may handle the ball, and only inside their own penalty area.','This player wears different coloured gloves and shirt.'),
 (F,'rules','easy','What colour card does a referee show to send a player off?',['Yellow','Red','Green','Blue'],'Red','A red card means the player must leave the pitch. A yellow card is a warning.','It is the colour of a stop sign.'),
 (F,'players','easy','Lionel Messi plays for which national team?',['Spain','Portugal','Argentina','Brazil'],'Argentina','Lionel Messi was born in Rosario, Argentina, and captained Argentina to the 2022 World Cup title.','Same country that won the 2022 World Cup.'),
 (F,'players','easy','Cristiano Ronaldo plays for which national team?',['Portugal','Spain','Brazil','Italy'],'Portugal','Cristiano Ronaldo was born on the Portuguese island of Madeira and is Portugal\'s record goal scorer.','A country next to Spain.'),
 (F,'world_cup','easy','How often is the men\'s FIFA World Cup usually held?',['Every year','Every 2 years','Every 4 years','Every 5 years'],'Every 4 years','The World Cup is held every four years, for example 2014, 2018 and 2022.','Same as the Summer Olympics.'),
 (F,'rules','easy','What do we call a match that ends with the same score for both teams?',['A draw','A penalty','An offside','A corner'],'A draw','When both teams score the same number of goals, the match is a draw (also called a tie).','Nobody wins and nobody loses.'),
 (F,'national_teams','easy','Which national team is nicknamed "Les Bleus" (The Blues)?',['Italy','France','Belgium','Netherlands'],'France','France\'s team is called Les Bleus because of their blue shirts.','"Les Bleus" is French.'),
 (F,'national_teams','easy','What is the nickname of Belgium\'s national football team?',['The Red Devils','Oranje','The Azzurri','The Three Lions'],'The Red Devils','Belgium\'s team is known as the Red Devils (Rode Duivels / Diables Rouges).','Their shirts are red.'),
 (F,'world_cup','easy','Which country has won the most men\'s FIFA World Cups?',['Germany','Italy','Brazil','Argentina'],'Brazil','Brazil has won the World Cup five times: 1958, 1962, 1970, 1994 and 2002.','Famous for yellow shirts and samba football.'),
 (F,'world_cup','medium','In which country was the 2022 FIFA World Cup played?',['Qatar','Russia','Brazil','United States'],'Qatar','The 2022 World Cup was held in Qatar, the first World Cup in the Middle East.','A country in the Middle East.'),
 (F,'clubs','medium','In which country do FC Barcelona and Real Madrid play?',['Spain','Italy','Portugal','France'],'Spain','Both clubs play in Spain\'s top league, La Liga. Their matches are called "El Clásico".','Think of the league called La Liga.'),
 (F,'clubs','medium','Bayern Munich is a football club from which country?',['Austria','Germany','Switzerland','Netherlands'],'Germany','Bayern Munich is from Munich in Germany and plays in the Bundesliga.','Munich is a big city in this country.'),
 (F,'competitions','medium','Which competition is played by the top club teams of Europe?',['UEFA Champions League','Copa América','FIFA World Cup','Africa Cup of Nations'],'UEFA Champions League','The UEFA Champions League is the biggest yearly competition for European clubs.','Its famous anthem plays before every match.'),
 (F,'competitions','medium','The Copa América is a tournament for national teams from which continent?',['Europe','Africa','South America','Asia'],'South America','The Copa América is the oldest international tournament for national teams, played by South American countries (sometimes with guests).','"América" is in the name.'),
 (F,'players','medium','Kylian Mbappé plays for which national team?',['Belgium','France','Spain','Cameroon'],'France','Kylian Mbappé was born in Paris and won the 2018 World Cup with France.','The team called Les Bleus.'),
 (F,'rules','medium','How far is the penalty spot from the goal line?',['9 metres','11 metres','16 metres','20 metres'],'11 metres','The penalty spot is 11 metres (12 yards) from the goal line.','A little more than 10 metres.'),
 (F,'stadiums','medium','Wembley Stadium is in which city?',['London','Manchester','Paris','Madrid'],'London','Wembley is England\'s national stadium, in London. It has a famous giant arch.','The capital of England.'),
 (F,'national_teams','medium','The Netherlands national team is famous for playing in which colour?',['Orange','Blue','Red','Green'],'Orange','The Dutch play in orange, the colour of their royal family, the House of Orange.','Like the fruit!'),
 (F,'history','medium','Which country hosted AND won the 1998 FIFA World Cup?',['France','Brazil','Germany','Italy'],'France','France hosted the 1998 World Cup and beat Brazil 3-0 in the final to win their first title.','Its capital is Paris.'),
 (F,'world_cup','medium','Which country won the 2014 FIFA World Cup in Brazil?',['Argentina','Germany','Netherlands','Spain'],'Germany','Germany beat Argentina 1-0 in the final in Rio de Janeiro after extra time.','Their capital is Berlin.'),
 (F,'competitions','medium','Which country won UEFA Euro 2024?',['Spain','England','France','Germany'],'Spain','Spain beat England 2-1 in the final in Berlin to win Euro 2024, their fourth European title.','Their club league is La Liga.'),
 (F,'competitions','medium','The Bundesliga is the top football league of which country?',['Germany','Belgium','Spain','Italy'],'Germany','The Bundesliga is Germany\'s top league. "Bundes" refers to the federal country of Germany.','Bayern Munich plays in it.'),
 (F,'rules','medium','What is awarded when a defender is the last to touch the ball before it goes over their own goal line (not into the goal)?',['A throw-in','A corner kick','A goal kick','A penalty'],'A corner kick','If the defending team last touched the ball over its own goal line, the attackers get a corner kick.','The kick is taken from the corner flag.'),
 (F,'history','hard','In which country was the very first FIFA World Cup held, in 1930?',['Uruguay','Brazil','Italy','England'],'Uruguay','The first World Cup was held in Uruguay in 1930, and Uruguay won it.','A small South American country next to Argentina.'),
 (F,'stadiums','hard','The Santiago Bernabéu is the home stadium of which club?',['FC Barcelona','Real Madrid','Atlético Madrid','Sevilla'],'Real Madrid','The Santiago Bernabéu in Madrid is named after a former Real Madrid president.','A club from Spain\'s capital wearing white.'),
 (F,'stadiums','hard','Which club plays its home matches at the Camp Nou?',['FC Barcelona','Real Madrid','Valencia','Juventus'],'FC Barcelona','Camp Nou in Barcelona is one of the largest stadiums in Europe and home of FC Barcelona.','Messi played here for many years.'),
 (F,'world_cup','hard','Which country won the 2010 FIFA World Cup in South Africa?',['Netherlands','Spain','Germany','Brazil'],'Spain','Spain beat the Netherlands 1-0 in the final to win their first World Cup.','The same country that won Euro 2024.'),
 (F,'players','hard','Which Belgian midfielder played for Manchester City for many years and is famous for his amazing passes?',['Kevin De Bruyne','Eden Hazard','Romelu Lukaku','Thibaut Courtois'],'Kevin De Bruyne','Kevin De Bruyne won many trophies with Manchester City and is one of Belgium\'s greatest players.','His initials are K.D.B.'),
 (F,'history','hard','How many FIFA World Cups did the Brazilian legend Pelé win as a player?',['1','2','3','4'],'3','Pelé won the World Cup in 1958, 1962 and 1970 — the only player to win three.','More than two!'),
 (F,'world_cup','hard','Which three countries hosted the 2026 FIFA World Cup?',['USA, Canada and Mexico','Spain, Portugal and Morocco','Brazil, Argentina and Chile','England, Scotland and Wales'],'USA, Canada and Mexico','The 2026 World Cup was shared by the USA, Canada and Mexico and was the first with 48 teams.','All three are in North America.'),
]

C = 'countries'
countries = [
 (C,'capitals','easy','What is the capital city of France?',['Paris','Lyon','Marseille','Nice'],'Paris','Paris is the capital of France, famous for the Eiffel Tower.','The Eiffel Tower is there.'),
 (C,'capitals','easy','What is the capital city of Belgium?',['Antwerp','Brussels','Ghent','Bruges'],'Brussels','Brussels is the capital of Belgium and also home to many European Union institutions.','Famous for the Atomium.'),
 (C,'capitals','easy','What is the capital city of Luxembourg?',['Luxembourg City','Esch-sur-Alzette','Brussels','Metz'],'Luxembourg City','The capital of Luxembourg has the same name as the country: Luxembourg City.','It shares its name with the country.'),
 (C,'continents','easy','On which continent is Egypt?',['Asia','Europe','Africa','South America'],'Africa','Egypt is in the north-east corner of Africa. A small part (Sinai) reaches into Asia.','The Sahara desert is on this continent.'),
 (C,'continents','easy','How many continents are there in the most common model used in schools?',['5','6','7','8'],'7','The seven continents are Africa, Antarctica, Asia, Australia (Oceania), Europe, North America and South America.','More than the days in a school week.'),
 (C,'geography','easy','Which is the largest ocean on Earth?',['Atlantic Ocean','Indian Ocean','Arctic Ocean','Pacific Ocean'],'Pacific Ocean','The Pacific Ocean is the largest and deepest ocean, bigger than all the land on Earth put together.','Its name means "peaceful".'),
 (C,'continents','easy','On which continent is Brazil?',['Africa','South America','North America','Europe'],'South America','Brazil is the largest country in South America.','The Amazon rainforest is there.'),
 (C,'capitals','easy','What is the capital city of Italy?',['Milan','Venice','Rome','Naples'],'Rome','Rome is the capital of Italy. It is so old that it is called "the Eternal City".','The Colosseum is there.'),
 (C,'capitals','easy','What is the capital city of Spain?',['Barcelona','Madrid','Seville','Valencia'],'Madrid','Madrid is the capital of Spain and lies right in the middle of the country.','Real Madrid\'s home city.'),
 (C,'geography','easy','Which is the largest country in the world by area?',['China','Canada','United States','Russia'],'Russia','Russia is the largest country by area. It stretches across Europe and Asia.','It is in both Europe and Asia.'),
 (C,'country_facts','easy','Which country is shaped like a boot?',['Greece','Italy','Spain','Norway'],'Italy','On a map, Italy looks like a boot kicking a ball — the ball is the island of Sicily!','Pizza and pasta come from here.'),
 (C,'geography','easy','On which continent is the Sahara Desert?',['Asia','Africa','Australia','South America'],'Africa','The Sahara is the largest hot desert in the world, covering much of North Africa.','Egypt is on the same continent.'),
 (C,'capitals','medium','What is the capital city of Germany?',['Munich','Hamburg','Berlin','Frankfurt'],'Berlin','Berlin is the capital and largest city of Germany.','The Euro 2024 final was played there.'),
 (C,'capitals','medium','What is the capital city of the Netherlands?',['Amsterdam','Rotterdam','Utrecht','Eindhoven'],'Amsterdam','Amsterdam is the capital, but the government and King work mostly in The Hague.','Famous for its canals.'),
 (C,'neighbours','medium','Which of these countries does NOT border Luxembourg?',['Belgium','France','Germany','Netherlands'],'Netherlands','Luxembourg borders Belgium, France and Germany. The Netherlands is further north.','Look for the one further north.'),
 (C,'landmarks','medium','In which country is the Colosseum?',['Greece','Italy','Egypt','Turkey'],'Italy','The Colosseum in Rome is an ancient arena built almost 2,000 years ago.','Same country as Rome.'),
 (C,'landmarks','medium','In which country is the Great Wall?',['Japan','China','India','Mongolia'],'China','The Great Wall of China was built over many centuries and is thousands of kilometres long.','It is in the country with the most people in East Asia.'),
 (C,'landmarks','medium','In which country are the Pyramids of Giza?',['Mexico','Egypt','Peru','Morocco'],'Egypt','The Great Pyramid of Giza is over 4,500 years old and is one of the Seven Wonders of the Ancient World.','The Nile flows through it.'),
 (C,'geography','medium','What is the longest river in Africa?',['Congo','Niger','Nile','Zambezi'],'Nile','The Nile flows north through Africa into the Mediterranean Sea. It is often called the longest river in the world.','It flows through Egypt.'),
 (C,'capitals','medium','What is the capital city of Japan?',['Osaka','Kyoto','Tokyo','Hiroshima'],'Tokyo','Tokyo is Japan\'s capital and one of the biggest cities in the world.','It hosted the 2020 Olympics (held in 2021).'),
 (C,'capitals','medium','What is the capital city of Pakistan?',['Karachi','Lahore','Islamabad','Peshawar'],'Islamabad','Islamabad became Pakistan\'s capital in the 1960s. Karachi is the biggest city.','Its name begins with "Islam".'),
 (C,'geography','medium','What is the highest mountain in the world?',['K2','Mont Blanc','Mount Kilimanjaro','Mount Everest'],'Mount Everest','Mount Everest, in the Himalayas between Nepal and China, is about 8,849 metres high.','It is in the Himalayas.'),
 (C,'continents','medium','Which is the coldest continent?',['Europe','Asia','Antarctica','North America'],'Antarctica','Antarctica is covered by thick ice and is the coldest, windiest continent. Penguins live there.','The South Pole is there.'),
 (C,'geography','medium','Which river flows through Paris?',['Seine','Rhine','Thames','Danube'],'Seine','The Seine flows through Paris. Many famous bridges cross it.','Its name sounds like "sen".'),
 (C,'landmarks','medium','In which country is Machu Picchu, the ancient city in the mountains?',['Mexico','Peru','Chile','Spain'],'Peru','Machu Picchu was built by the Inca high in the Andes mountains of Peru.','A country in South America with the Andes.'),
 (C,'capitals','hard','What is the capital city of Australia?',['Sydney','Melbourne','Canberra','Perth'],'Canberra','Canberra was built to be the capital as a compromise between Sydney and Melbourne.','It is not the biggest city.'),
 (C,'capitals','hard','What is the capital city of Canada?',['Toronto','Vancouver','Ottawa','Montreal'],'Ottawa','Ottawa is Canada\'s capital, in the province of Ontario. Toronto is the largest city.','It is not the biggest city.'),
 (C,'capitals','hard','What is the capital city of Turkey?',['Istanbul','Ankara','Izmir','Antalya'],'Ankara','Ankara has been Turkey\'s capital since 1923. Istanbul is the largest city.','Not Istanbul!'),
 (C,'neighbours','hard','Which small country lies between France and Spain in the Pyrenees mountains?',['Andorra','Monaco','Liechtenstein','San Marino'],'Andorra','Andorra is a tiny country high in the Pyrenees, between France and Spain.','Its name starts with "And".'),
 (C,'geography','hard','What is the smallest country in the world?',['Monaco','Vatican City','San Marino','Malta'],'Vatican City','Vatican City is inside the city of Rome and is smaller than many parks.','It is inside Rome.'),
 (C,'country_facts','hard','How many official languages does Belgium have?',['1','2','3','4'],'3','Belgium has three official languages: Dutch (Flemish), French and German.','Dutch, French and ...?'),
 (C,'capitals','hard','What is the capital city of Morocco?',['Casablanca','Marrakesh','Rabat','Fes'],'Rabat','Rabat is Morocco\'s capital. Casablanca is the largest city.','Not the largest city.'),
]

FL = 'flags'
def flagq(n_emoji, diff, country, options, expl, hint=None):
    return (FL,'identify',diff,'Which country does this flag belong to?',options,country,expl,hint,emoji(n_emoji))
flags = [
 flagq('🇧🇪','easy','Belgium',['Belgium','Germany','Romania','Chad'],'Belgium\'s flag has three vertical stripes: black, yellow and red.','Vertical black, yellow, red.'),
 flagq('🇫🇷','easy','France',['France','Netherlands','Italy','Russia'],'The French flag, the "Tricolore", has vertical blue, white and red stripes.','Vertical stripes: blue first.'),
 flagq('🇯🇵','easy','Japan',['Japan','South Korea','Bangladesh','China'],'Japan\'s flag is a red circle on white. The circle stands for the sun.','The land of the rising sun.'),
 flagq('🇧🇷','easy','Brazil',['Brazil','Portugal','Argentina','Colombia'],'Brazil\'s flag is green with a yellow diamond and a blue globe full of stars.','Green, yellow and a starry globe.'),
 flagq('🇨🇦','easy','Canada',['Canada','United States','Switzerland','Peru'],'Canada\'s flag has a red maple leaf in the middle.','Look at the leaf.'),
 flagq('🇮🇹','easy','Italy',['Italy','Ireland','Mexico','Hungary'],'Italy\'s flag has vertical green, white and red stripes.','Green, white, red — like a pizza margherita!'),
 flagq('🇩🇪','easy','Germany',['Germany','Belgium','Spain','Austria'],'Germany\'s flag has horizontal black, red and gold stripes.','Horizontal black, red, gold.'),
 flagq('🇬🇧','easy','United Kingdom',['United Kingdom','Australia','United States','Norway'],'The flag of the United Kingdom is called the Union Jack. It combines crosses of England, Scotland and Ireland.','It is called the Union Jack.'),
 flagq('🇺🇸','easy','United States',['United States','Liberia','Malaysia','United Kingdom'],'The US flag has 50 stars (one for each state) and 13 stripes.','Stars and stripes.'),
 flagq('🇵🇰','easy','Pakistan',['Pakistan','Turkey','Algeria','Saudi Arabia'],'Pakistan\'s flag is green with a white crescent moon and star, and a white stripe on the left.','Green with a crescent and a star.'),
 (FL,'symbols','easy','What symbol is in the middle of Canada\'s flag?',['A maple leaf','A star','A bear','A sun'],'A maple leaf','The red maple leaf is a famous symbol of Canada.','It comes from a tree.'),
 (FL,'colors','easy','Which colours are on the flag of Belgium?',['Black, yellow and red','Red, white and blue','Green, white and red','Blue and yellow'],'Black, yellow and red','Belgium\'s flag has three vertical stripes: black, yellow and red.','Three vertical stripes, starting with black.'),
 (FL,'symbols','easy','Which country\'s flag is a red circle on a white background?',['China','Japan','Canada','Switzerland'],'Japan','The red circle on Japan\'s flag represents the sun.','The land of the rising sun.'),
 flagq('🇱🇺','hard','Luxembourg',['Luxembourg','Netherlands','France','Russia'],'Luxembourg\'s flag has red, white and light blue horizontal stripes. The Dutch flag is similar but with darker blue.','Its blue stripe is light blue.'),
 flagq('🇳🇱','medium','Netherlands',['Netherlands','Luxembourg','France','Croatia'],'The Dutch flag has red, white and dark blue horizontal stripes.','Horizontal red, white, dark blue.'),
 flagq('🇪🇸','medium','Spain',['Spain','Portugal','Colombia','Germany'],'Spain\'s flag is red and yellow, with a coat of arms on the yellow stripe.','Red-yellow-red.'),
 flagq('🇵🇹','medium','Portugal',['Portugal','Spain','Brazil','Morocco'],'Portugal\'s flag is green and red with a golden armillary sphere (an old navigation instrument).','Green and red.'),
 flagq('🇦🇷','medium','Argentina',['Argentina','Uruguay','Greece','Honduras'],'Argentina\'s flag has light blue and white stripes with a golden "Sun of May" in the centre.','Light blue, white and a sun.'),
 flagq('🇨🇭','medium','Switzerland',['Switzerland','Denmark','Austria','Georgia'],'Switzerland\'s flag is a white cross on red. It is one of only two square national flags.','A white plus sign on red.'),
 flagq('🇹🇷','medium','Turkey',['Turkey','Tunisia','Pakistan','Morocco'],'Turkey\'s flag is red with a white crescent and star.','Red with a white crescent.'),
 flagq('🇰🇷','medium','South Korea',['South Korea','Japan','China','Taiwan'],'South Korea\'s flag shows a red and blue circle (taeguk) with four black symbols around it.','A red and blue circle.'),
 flagq('🇲🇦','medium','Morocco',['Morocco','Vietnam','China','Turkey'],'Morocco\'s flag is red with a green five-pointed star.','Red with a green star.'),
 flagq('🇸🇪','medium','Sweden',['Sweden','Norway','Finland','Denmark'],'Sweden\'s flag is blue with a yellow cross.','Blue with a yellow cross.'),
 (FL,'symbols','medium','How many stars are on the flag of the United States?',['13','48','50','52'],'50','There is one star for each of the 50 US states. The 13 stripes stand for the first 13 colonies.','One for each state.'),
 (FL,'symbols','medium','Which friendly creature appears on the flag of Wales?',['A lion','An eagle','A dragon','A horse'],'A dragon','The Welsh flag shows a red dragon (Y Ddraig Goch) on green and white.','It breathes fire in stories!'),
 (FL,'symbols','medium','Which symbols are on the flag of Pakistan?',['A crescent moon and a star','A maple leaf','A sun and a lion','A wheel'],'A crescent moon and a star','Pakistan\'s green flag has a white crescent moon and star; the white stripe represents minorities.','Look at the night sky.'),
 (FL,'colors','medium','Which colour is NOT on the flag of Germany?',['Black','Red','Gold','Blue'],'Blue','Germany\'s flag is black, red and gold — no blue.','The three colours are black, red and gold.'),
 flagq('🇮🇪','hard','Ireland',['Ireland','Italy','Ivory Coast','India'],'Ireland\'s flag is green, white and orange. Ivory Coast\'s flag uses the same colours in the opposite order.','Green comes first, next to the flagpole.'),
 flagq('🇳🇬','hard','Nigeria',['Nigeria','Ireland','Pakistan','Brazil'],'Nigeria\'s flag has green, white, green vertical stripes.','Green-white-green.'),
 flagq('🇬🇷','hard','Greece',['Greece','Argentina','Israel','Finland'],'Greece\'s flag has nine blue and white stripes and a white cross.','Nine blue and white stripes.'),
 flagq('🇳🇴','hard','Norway',['Norway','Denmark','Iceland','Finland'],'Norway\'s flag is red with a blue cross outlined in white.','Red with a blue-and-white cross.'),
 flagq('🇦🇺','hard','Australia',['Australia','New Zealand','United Kingdom','Fiji'],'Australia\'s flag has the Union Jack, a big seven-pointed star and the Southern Cross. New Zealand\'s flag has red stars instead of white.','Its stars are white.'),
 flagq('🇮🇳','hard','India',['India','Niger','Ireland','Ivory Coast'],'India\'s flag is saffron, white and green with a blue wheel called the Ashoka Chakra.','Look for the blue wheel.'),
 (FL,'symbols','hard','What is in the middle of India\'s flag?',['A blue wheel','A green star','A red sun','A white moon'],'A blue wheel','The blue wheel is the Ashoka Chakra. It has 24 spokes.','It has 24 spokes.'),
 (FL,'similar','hard','Indonesia\'s flag (red above white) looks almost the same as which other country\'s flag?',['Poland','Monaco','Japan','Austria'],'Monaco','Monaco and Indonesia both have red above white. Poland is the opposite: white above red!','A tiny country on the French coast.'),
 (FL,'similar','hard','Romania\'s flag looks almost identical to which country\'s flag?',['Chad','Belgium','France','Moldova'],'Chad','Romania and Chad both have blue, yellow and red vertical stripes — only the shade of blue is slightly different.','An African country.'),
]

L = 'languages'
languages = [
 (L,'countries','easy','Which language do most people speak in Brazil?',['Spanish','Portuguese','English','Italian'],'Portuguese','Brazil was colonised by Portugal, so Portuguese is its main language.','Not Spanish!'),
 (L,'greetings','easy','"Hola" means "hello" in which language?',['Italian','Spanish','French','German'],'Spanish','"¡Hola!" is how you say hello in Spanish.','Spoken in Spain and Mexico.'),
 (L,'greetings','easy','"Bonjour" means "hello" in which language?',['French','Spanish','Dutch','Portuguese'],'French','"Bonjour" literally means "good day" in French.','Spoken in Paris.'),
 (L,'countries','easy','What is the main language of Germany?',['Dutch','German','English','Polish'],'German','German is spoken in Germany, Austria, Switzerland, Luxembourg and parts of Belgium.','It has the same name as the country.'),
 (L,'vocabulary','easy','How do you say "thank you" in Spanish?',['Gracias','Merci','Danke','Grazie'],'Gracias','"Gracias" is Spanish. Merci is French, Danke is German, Grazie is Italian.','Spain and Mexico use it.'),
 (L,'countries','easy','Which language is mainly spoken in Russia?',['Polish','Russian','Ukrainian','German'],'Russian','Russian is the most spoken language in Russia.','Same name as the country.'),
 (L,'vocabulary','easy','What does the Spanish word "adiós" mean?',['Hello','Goodbye','Please','Thank you'],'Goodbye','"Adiós" means goodbye in Spanish.','You say it when you leave.'),
 (L,'countries','easy','Which language is spoken by the most people in China?',['Japanese','Mandarin Chinese','Korean','Hindi'],'Mandarin Chinese','Mandarin Chinese is the most widely spoken language in China.','It is a type of Chinese.'),
 (L,'vocabulary','medium','"Danke" means "thank you" in which language?',['German','Dutch','Swedish','French'],'German','"Danke" (or "Danke schön") is German for thank you.','Spoken in Berlin.'),
 (L,'vocabulary','medium','"Grazie" means "thank you" in which language?',['Spanish','Italian','Portuguese','Greek'],'Italian','"Grazie" is Italian for thank you.','Spoken in Rome.'),
 (L,'countries','medium','What is the main language of Egypt?',['Arabic','French','Turkish','Greek'],'Arabic','Arabic is the official language of Egypt.','It is written from right to left.'),
 (L,'countries','medium','Besides English, which language is an official language of Pakistan?',['Hindi','Urdu','Persian','Turkish'],'Urdu','Urdu is the national language of Pakistan; English is also official.','It starts with U.'),
 (L,'countries','medium','Which languages are official in Luxembourg?',['Luxembourgish, French and German','French and Dutch','German and Italian','Only Luxembourgish'],'Luxembourgish, French and German','Luxembourg has three official languages: Luxembourgish, French and German.','There are three.'),
 (L,'vocabulary','medium','"Arigatō" means "thank you" in which language?',['Chinese','Korean','Japanese','Thai'],'Japanese','"Arigatō" (ありがとう) is Japanese for thank you.','Spoken in Tokyo.'),
 (L,'greetings','medium','"Ciao" is a greeting from which language?',['Italian','Spanish','French','Portuguese'],'Italian','"Ciao" is Italian and can mean both hello and goodbye.','Same language as "grazie".'),
 (L,'vocabulary','medium','"Shukran" means "thank you" in which language?',['Arabic','Turkish','Urdu','Hebrew'],'Arabic','"Shukran" (شكرا) means thank you in Arabic.','Spoken in Egypt and Morocco.'),
 (L,'greetings','medium','What does the Japanese greeting "Konnichiwa" mean?',['Goodbye','Thank you','Hello','Good night'],'Hello','"Konnichiwa" is a friendly daytime hello in Japanese.','You say it when you meet someone.'),
 (L,'countries','medium','What is the main language spoken in Austria?',['German','French','Italian','Hungarian'],'German','People in Austria speak German, with their own Austrian accent and words.','Same as Germany.'),
 (L,'greetings','medium','"Olá" means "hello" in which language?',['Spanish','Portuguese','Italian','Romanian'],'Portuguese','"Olá" is Portuguese, spoken in Portugal and Brazil. Spanish uses "hola".','Spoken in Brazil.'),
 (L,'greetings','medium','What does the Arabic greeting "As-salamu alaykum" mean?',['Good morning','Peace be upon you','See you soon','Welcome home'],'Peace be upon you','"As-salamu alaykum" means "peace be upon you". The reply is "Wa alaykum as-salam".','It is about peace.'),
 (L,'countries','medium','In which part of Canada is French the main language?',['Quebec','British Columbia','Alberta','Nunavut'],'Quebec','In the province of Quebec, most people speak French.','Its biggest city is Montreal.'),
 (L,'greetings','medium','The greeting "Namaste" is widely used in which country?',['India','Japan','Brazil','Egypt'],'India','"Namaste" is a respectful greeting used in India and Nepal, often with palms pressed together.','A big country in South Asia.'),
 (L,'facts','medium','In which direction is Arabic written?',['Left to right','Right to left','Top to bottom only','Bottom to top'],'Right to left','Arabic (and Urdu) are written from right to left.','The opposite of English.'),
 (L,'facts','hard','Which language has the most native speakers in the world?',['English','Spanish','Mandarin Chinese','Hindi'],'Mandarin Chinese','Mandarin Chinese has the most native speakers. English has the most learners.','It is spoken mainly in China.'),
 (L,'facts','hard','How many official languages does Switzerland have?',['2','3','4','5'],'4','Switzerland has four national languages: German, French, Italian and Romansh.','More than Belgium.'),
 (L,'facts','hard','Which alphabet is used to write Russian?',['Latin','Greek','Cyrillic','Arabic'],'Cyrillic','Russian uses the Cyrillic alphabet, for example "Привет" (privet = hi).','It starts with C.'),
 (L,'greetings','hard','"Merhaba" means "hello" in which language?',['Turkish','Greek','Persian','Hungarian'],'Turkish','"Merhaba" is a common Turkish greeting.','Spoken in Istanbul.'),
 (L,'facts','hard','What is the name of the Korean alphabet?',['Kanji','Hangul','Devanagari','Cyrillic'],'Hangul','Hangul was created in the 1400s by King Sejong to make reading easier.','It starts with H.'),
 (L,'greetings','hard','"Jambo" means "hello" in which African language?',['Swahili','Zulu','Amharic','Yoruba'],'Swahili','"Jambo" is a Swahili greeting, used in Kenya and Tanzania.','Spoken in Kenya.'),
 (L,'facts','hard','How many official languages does the United Nations use?',['3','4','6','10'],'6','The UN uses Arabic, Chinese, English, French, Russian and Spanish.','Half a dozen.'),
]

def vocab(cat, sub, diff, word, meaning, wrong, lang, expl=None, reverse=False, langname=None):
    if reverse:
        return (cat, sub, diff, f'How do you say "{meaning}" in {langname}?', [word]+wrong, word,
                expl or f'"{word}" means "{meaning}" in {langname}.', None, None, {"text": word, "lang": lang})
    return (cat, sub, diff, f'What does the {langname} word "{word}" mean?', [meaning]+wrong, meaning,
            expl or f'"{word}" means "{meaning}".', None, None, {"text": word, "lang": lang})

NL='flemish'; nl='nl-BE'; N='Flemish'
flemish = [
 vocab(NL,'animals','easy','hond','dog',['cat','horse','bird'],nl,langname=N),
 vocab(NL,'animals','easy','kat','cat',['hond','koe','vis'],nl,reverse=True,langname=N),
 vocab(NL,'food','easy','appel','apple',['pear','banana','bread'],nl,langname=N),
 vocab(NL,'food','easy','brood','bread',['butter','cheese','milk'],nl,langname=N),
 vocab(NL,'colors','easy','rood','red',['blue','green','yellow'],nl,langname=N),
 vocab(NL,'colors','easy','blauw','blue',['geel','groen','zwart'],nl,reverse=True,langname=N),
 vocab(NL,'numbers','easy','twee','two',['three','ten','twelve'],nl,langname=N),
 vocab(NL,'numbers','easy','drie','three',['vier','twee','zes'],nl,reverse=True,langname=N),
 vocab(NL,'family','easy','moeder','mother',['father','sister','grandmother'],nl,expl='"Moeder" means mother. Children often say "mama".',langname=N),
 vocab(NL,'expressions','easy','goedemorgen','good morning',['good night','good afternoon','goodbye'],nl,langname=N),
 vocab(NL,'expressions','easy','dank je wel','thank you',['please','sorry','hello'],nl,expl='"Dank je wel" means thank you (very much).',langname=N),
 vocab(NL,'animals','medium','paard','horse',['cow','sheep','pig'],nl,langname=N),
 vocab(NL,'animals','medium','vogel','bird',['fish','mouse','frog'],nl,langname=N),
 vocab(NL,'food','medium','kaas','cheese',['butter','milk','egg'],nl,langname=N),
 vocab(NL,'food','medium','melk','milk',['kaas','boter','ei'],nl,reverse=True,langname=N),
 vocab(NL,'colors','medium','geel','yellow',['purple','orange','brown'],nl,langname=N),
 vocab(NL,'colors','medium','zwart','black',['white','grey','brown'],nl,langname=N),
 vocab(NL,'numbers','medium','tien','ten',['two','twenty','eleven'],nl,langname=N),
 vocab(NL,'school','medium','boek','book',['bag','pen','desk'],nl,langname=N),
 vocab(NL,'school','medium','potlood','pencil',['gom','schrift','bord'],nl,reverse=True,expl='"Potlood" means pencil. "Gom" is an eraser and "schrift" is a notebook.',langname=N),
 vocab(NL,'family','medium','broer','brother',['sister','cousin','uncle'],nl,langname=N),
 vocab(NL,'family','medium','zus','sister',['broer','oma','tante'],nl,reverse=True,expl='"Zus" means sister. "Broer" is brother, "oma" grandma, "tante" aunt.',langname=N),
 vocab(NL,'expressions','medium','alsjeblieft','please',['thank you','sorry','goodbye'],nl,expl='"Alsjeblieft" means please. It is also said when handing something over ("here you go").',langname=N),
 vocab(NL,'expressions','medium','tot straks','see you later',['good night','welcome','well done'],nl,langname=N),
 vocab(NL,'sentences','hard','Ik heb honger','I am hungry',['I am tired','I am happy','I am thirsty'],nl,expl='"Ik heb honger" literally means "I have hunger" = I am hungry.',langname=N),
 vocab(NL,'sentences','hard','Hoe gaat het?','How are you?',['What is your name?','Where do you live?','How old are you?'],nl,langname=N),
 vocab(NL,'sentences','hard','Ik ben moe','I am tired',['I am hungry','I am cold','I am late'],nl,langname=N),
 vocab(NL,'numbers','hard','twintig','twenty',['twelve','two','thirty'],nl,langname=N),
 vocab(NL,'food','hard','aardbei','strawberry',['potato','carrot','cherry'],nl,langname=N),
 vocab(NL,'animals','hard','konijn','rabbit',['king','hedgehog','squirrel'],nl,expl='"Konijn" means rabbit. Careful: "koning" means king!',langname=N),
 vocab(NL,'school','hard','juf','teacher',['classroom','homework','playground'],nl,expl='Children call a female teacher "juf" and a male teacher "meester".',langname=N),
 vocab(NL,'food','hard','frieten','fries',['chocolate','waffles','pancakes'],nl,expl='Belgian "frieten" (fries) are world famous, often eaten from a "frietkot".',langname=N),
 vocab(NL,'sentences','hard','Ik spreek een beetje Nederlands','I speak a little Dutch',['I speak Dutch very well','I do not speak Dutch','I am learning to read'],nl,expl='"Een beetje" means "a little". Flemish is the Dutch spoken in Flanders.',langname=N),
]

FR='french'; fr='fr-FR'; Fn='French'
french = [
 vocab(FR,'animals','easy','chien','dog',['cat','horse','bird'],fr,langname=Fn),
 vocab(FR,'animals','easy','chat','cat',['chien','cheval','oiseau'],fr,reverse=True,langname=Fn),
 vocab(FR,'food','easy','pomme','apple',['pear','plum','orange'],fr,expl='"Pomme" means apple. Fun fact: "pomme de terre" (apple of the earth) means potato!',langname=Fn),
 vocab(FR,'food','easy','pain','bread',['butter','cake','rice'],fr,langname=Fn),
 vocab(FR,'colors','easy','rouge','red',['blue','green','black'],fr,langname=Fn),
 vocab(FR,'colors','easy','vert','green',['bleu','jaune','noir'],fr,reverse=True,langname=Fn),
 vocab(FR,'numbers','easy','deux','two',['ten','twelve','three'],fr,langname=Fn),
 vocab(FR,'numbers','easy','cinq','five',['six','quatre','sept'],fr,reverse=True,langname=Fn),
 vocab(FR,'greetings','easy','merci','thank you',['please','hello','sorry'],fr,langname=Fn),
 vocab(FR,'greetings','easy','au revoir','goodbye',['good morning','welcome','see you'],fr,expl='"Au revoir" means goodbye (literally "until we see again").',langname=Fn),
 vocab(FR,'family','easy','père','father',['mother','brother','uncle'],fr,langname=Fn),
 vocab(FR,'animals','medium','cheval','horse',['cow','dog','goat'],fr,langname=Fn),
 vocab(FR,'animals','medium','oiseau','bird',['fish','mouse','snake'],fr,langname=Fn),
 vocab(FR,'food','medium','fromage','cheese',['butter','milk','ham'],fr,langname=Fn),
 vocab(FR,'food','medium','eau','water',['lait','jus','pain'],fr,reverse=True,expl='"Eau" means water. "Lait" is milk and "jus" is juice.',langname=Fn),
 vocab(FR,'colors','medium','jaune','yellow',['pink','orange','purple'],fr,langname=Fn),
 vocab(FR,'colors','medium','noir','black',['white','grey','brown'],fr,langname=Fn),
 vocab(FR,'numbers','medium','dix','ten',['six','two','twenty'],fr,langname=Fn),
 vocab(FR,'numbers','medium','douze','twelve',['deux','onze','treize'],fr,reverse=True,expl='"Douze" is twelve. "Onze" is eleven and "treize" is thirteen.',langname=Fn),
 vocab(FR,'school','medium','livre','book',['pen','bag','table'],fr,langname=Fn),
 vocab(FR,'school','medium','école','school',['classe','cahier','crayon'],fr,reverse=True,langname=Fn),
 vocab(FR,'family','medium','sœur','sister',['brother','aunt','cousin'],fr,langname=Fn),
 vocab(FR,'family','medium','grand-mère','grandmother',['grandfather','mother','aunt'],fr,langname=Fn),
 vocab(FR,'greetings','medium','bonne nuit','good night',['good morning','good luck','good day'],fr,langname=Fn),
 vocab(FR,'greetings','medium','s\'il te plaît','please',['thank you','excuse me','you\'re welcome'],fr,langname=Fn),
 vocab(FR,'sentences','hard','J\'ai faim','I am hungry',['I am tired','I am cold','I am happy'],fr,expl='"J\'ai faim" literally means "I have hunger" = I am hungry.',langname=Fn),
 vocab(FR,'sentences','hard','Comment ça va ?','How are you?',['What is your name?','Where are you?','How old are you?'],fr,langname=Fn),
 vocab(FR,'sentences','hard','Je m\'appelle Léo','My name is Léo',['I like Léo','I am Léo\'s friend','Léo is calling me'],fr,expl='"Je m\'appelle..." is how you say "My name is..." in French.',langname=Fn),
 vocab(FR,'numbers','hard','vingt','twenty',['twelve','two','thirty'],fr,langname=Fn),
 vocab(FR,'school','hard','crayon','pencil',['eraser','ruler','backpack'],fr,expl='In French, "crayon" means pencil. An eraser is "une gomme".',langname=Fn),
 vocab(FR,'animals','hard','papillon','butterfly',['bee','ladybird','spider'],fr,langname=Fn),
 vocab(FR,'food','hard','fraise','strawberry',['raspberry','cherry','grape'],fr,langname=Fn),
 vocab(FR,'sentences','hard','J\'aime le football','I like football',['I play football','I watch football','I have a football'],fr,expl='"J\'aime" means "I like" or "I love".',langname=Fn),
]

banks = {'football': football, 'countries': countries, 'flags': flags, 'languages': languages, 'flemish': flemish, 'french': french}
os.makedirs(OUT, exist_ok=True)
for cat, rows in banks.items():
    out = []
    for i, r in enumerate(rows, 1):
        r = list(r) + [None] * (10 - len(r))
        c, sub, diff, text, opts, ans, expl, hint, image, audio = r
        out.append(q(c, i, sub, diff, text, opts, ans, expl, hint, image, audio))
    texts = [x['question'] + str(x['image']) for x in out]
    assert len(texts) == len(set(texts)), f'duplicate question in {cat}'
    with open(os.path.join(OUT, f'{cat}.json'), 'w') as f:
        json.dump({"category": cat, "questions": out}, f, indent=1, ensure_ascii=False)
    from collections import Counter
    print(cat, len(out), dict(Counter(x['difficulty'] for x in out)))
