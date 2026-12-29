// Approximate cooked portions. Each row specifies grams, protein, carbohydrate and fat in grams.
// Semicolon-separated names share a recipe profile. Text after | contains alternate search names.
const regionalFoods=[]
function dishes(cat,unit,rows){
 for(const line of rows.trim().split('\n')){
 const [g,p,c,f,...rest]=line.trim().split(' ')
 for(const raw of rest.join(' ').split(';')){
 const [name,alias='']=raw.split('|')
 regionalFoods.push({name,alias,cat,unit:unit+' · '+g+' g',grams:+g,p:+p,c:+c,f:+f,kcal:Math.round(4*p+4*c+9*f),id:'ind'+regionalFoods.length})
 }
 }
}
dishes('Andhra · Koora','1 bowl',`
150 5 15 13 Gutti vankaya kura|stuffed brinjal eggplant గుత్తి వంకాయ
150 3 13 7 Vankaya tomato kura|brinjal వంకాయ;Vankaya ulli karam;Vankaya allam karam;Vankaya capsicum kura
150 5 19 7 Vankaya batani kura;Vankaya senagapappu kura;Vankaya bangaladumpa kura
150 3 12 6 Bendakaya tomato kura|okra bhindi బెండకాయ;Bendakaya ullipaya kura;Bendakaya perugu kura
150 3 10 6 Dondakaya kura|ivy gourd tindora దొండకాయ;Dondakaya ulli karam;Dondakaya tomato kura
150 4 14 11 Gutti dondakaya;Gutti kakarakaya;Gutti beerakaya
150 2 10 5 Beerakaya tomato kura|ridge gourd బీరకాయ;Sorakaya kura|anapakaya bottle gourd సొరకాయ;Dosakaya tomato kura|yellow cucumber దోసకాయ;Potlakaya kura|snake gourd;Gummadikaya kura|pumpkin;Boodida gummadikaya kura;Chow chow kura|chayote
150 6 18 6 Beerakaya senagapappu kura;Beerakaya pesara pappu kura;Sorakaya senagapappu kura;Potlakaya pesara pappu kura;Cabbage senagapappu kura;Dosakaya senagapappu kura
150 3 14 7 Kakarakaya bellam kura|bitter gourd;Kakarakaya ulli karam;Munakkaya tomato kura|drumstick mulakkada;Munakkaya kaju kura light;Goru chikkudukaya kura|cluster beans;Chikkudukaya tomato kura|broad beans
150 4 26 7 Bangaladumpa kura|potato aloo బంగాళాదుంప;Aloo tomato kura;Aratikaya kura|raw banana;Aratikaya ava petti kura;Kanda kura|yam;Kanda bachali kura;Chamadumpa kura|arbi taro;Chilakada dumpa kura|sweet potato
150 5 23 7 Aloo batani kura;Aloo gobi kura;Aloo beans kura;Bangaladumpa munakkaya kura;Panasa pottu kura|jackfruit
150 3 14 6 Cabbage kura;Carrot beans kura;Cauliflower kura;Beetroot kura;Capsicum tomato kura;Tomato ullipaya kura;Boppayikaya kura|raw papaya;Mullangi kura|radish
150 5 11 6 Thotakura kura|amaranth తోటకూర;Palakura kura|spinach పాలకూర;Bachali kura;Gongura ullipaya kura|గోంగూర;Menthikura;Munagaku kura|moringa;Chukkakura kura;Ponnaganti kura
150 8 19 7 Thotakura pesara pappu kura;Palakura senagapappu kura;Menthikura pappu kura;Mulakada pesara kura
150 9 27 6 Senagala kura|chickpeas;Alasandala kura|lobia;Pesala kura|whole green gram;Rajma kura;Ulavala kura;Anapakaya ginjala kura
150 5 15 11 Mushroom masala kura;Capsicum masala kura;Vegetable kurma;Cauliflower kurma;Mirchi ka salan;Bagara baingan
150 8 18 18 Jeedipappu tomato kura|cashew kaju curry
150 13 12 15 Paneer tomato kura;Palakura paneer
150 14 14 7 Soya chunks kura|meal maker
`)
dishes('Andhra · Vepudu','1 small bowl',`
100 2 10 8 Bendakaya vepudu|okra fry bhindi;Dondakaya vepudu|tindora fry;Kakarakaya vepudu;Vankaya vepudu;Potlakaya vepudu;Cabbage vepudu;Cauliflower vepudu;Beerakaya vepudu;Dosakaya vepudu
100 4 12 10 Bendakaya pallila vepudu;Dondakaya karam podi;Goru chikkudukaya vepudu;Chikkudukaya vepudu;Beans kobbari vepudu;Carrot kobbari vepudu;Beetroot kobbari vepudu
100 3 24 10 Bangaladumpa vepudu|potato fry;Aratikaya vepudu;Kanda vepudu;Chamadumpa vepudu;Chilakada dumpa vepudu
100 4 8 7 Mushroom vepudu;Palakura vepudu;Thotakura vepudu;Munagaku vepudu
`)
dishes('Andhra · Pappu','1 bowl',`
150 9 23 4 Mudda pappu|plain toor dal ముద్దపప్పు;Kandi pappu;Pesara pappu|moong dal;Masoor dal
150 8 21 4 Tomato pappu|టమాట పప్పు;Gongura pappu|గోంగూర పప్పు;Palakura pappu|spinach dal పాలకూర పప్పు;Thotakura pappu;Bachali pappu;Chukkakura pappu;Menthikura pappu;Munagaku pappu;Chintachiguru pappu;Gangavalli pappu;Ponnaganti pappu
150 7 22 4 Mamidikaya pappu|mango dal మామిడికాయ పప్పు;Dosakaya pappu;Beerakaya pappu;Sorakaya pappu;Vankaya pappu;Bendakaya pappu;Munakkaya pappu;Gummadikaya pappu;Cabbage pappu;Mullangi pappu;Potlakaya pappu;Nimmakaya pappu;Usirikaya pappu
150 8 23 7 Pappu mamidikaya with ghee;Palakura pesarapappu;Pappu menthikoora with ghee
`)
dishes('Andhra · Pulusu & charu','1 bowl',`
180 2 14 4 Mukkala pulusu|dappalam;Gummadikaya pulusu;Bendakaya pulusu;Sorakaya pulusu;Vankaya pulusu;Munakkaya pulusu;Ullipaya pulusu;Tomato pulusu;Dosakaya pulusu;Kakarakaya pulusu;Mamidikaya pulusu;Thotakura pulusu
180 3 22 5 Chamadumpa pulusu;Chilakada dumpa pulusu;Aratikaya pulusu;Kanda pulusu
180 5 12 6 Majjiga pulusu|buttermilk curry మజ్జిగ పులుసు;Perugu pulusu;Menthulu majjiga
180 5 16 3 Pappu charu|పప్పు చారు;Ulavacharu|ulava charu horse gram;Sambar|సాంబార్;Munakkaya sambar;Ullipaya sambar
180 1 7 2 Tomato charu|rasam చారు;Miriyala charu|pepper rasam;Pachi pulusu;Kobbari charu;Nimmakaya charu;Allam charu;Vellulli charu|garlic rasam
`)
dishes('Andhra · Meat, fish & egg','1 bowl, edible portion',`
150 24 7 13 Kodi kura|chicken curry కోడి కూర;Gongura chicken;Natu kodi pulusu;Natu kodi kura;Kodi pulusu;Chintachiguru chicken;Mamidikaya chicken;Andhra pepper chicken
150 26 6 17 Kodi vepudu|chicken fry;Chicken Guntur;Chicken 65;Chicken pakodi;Kaju chicken;Chicken pickle style fry
150 23 7 19 Mutton kura;Gongura mutton;Mutton pulusu;Mutton keema;Mutton vepudu;Chintachiguru mutton;Mutton pepper fry
150 22 8 10 Chepala pulusu|fish curry చేపల పులుసు;Nellore chepala pulusu;Bommidala pulusu;Korameenu kura;Bommidala iguru;Royyala iguru|prawn curry రొయ్యలు;Royyala pulusu;Gongura royyalu;Mamidikaya royyalu;Peethala kura|crab curry;Peethala pulusu
120 23 5 12 Chepa vepudu|fish fry;Vanjaram fry;Korameenu fry;Royyala vepudu|prawn fry;Nethallu vepudu
150 16 9 8 Beerakaya royyalu;Sorakaya royyalu;Dosakaya royyalu;Vankaya royyalu;Munakkaya royyalu
150 8 8 9 Kodi guddu pulusu|egg curry గుడ్డు పులుసు;Guddu kura;Egg tomato curry;Egg masala single
120 13 5 14 Guddu porutu|egg bhurji;Andhra omelette;Guddu vepudu
`)
dishes('Andhra · Pachadi & pickles','1 tbsp',`
15 0.5 2 3 Avakaya|mango pickle ఆవకాయ;Magaya;Gongura nilva pachadi;Nimmakaya uragaya;Usirikaya avakaya;Tomato pickle;Allam pachadi;Chintakaya pachadi;Pandu mirapakaya pachadi;Vellulli avakaya;Dabbakaya pickle;Dosavakaya
15 0.5 2 1.5 Gongura pachadi|గోంగూర పచ్చడి;Dosakaya pachadi;Beerakaya pachadi;Beerakaya thokku pachadi;Tomato pachadi;Vankaya pachadi;Bendakaya pachadi;Dondakaya pachadi;Kothimeera pachadi;Pudina pachadi;Karivepaku pachadi;Mamidikaya pachadi;Ulli pachadi;Pachi mirchi pachadi;Sorakaya pachadi;Cabbage pachadi;Kakarakaya pachadi
15 2 3 4 Palli chutney|peanut chutney;Kobbari pachadi|coconut chutney;Nuvvula pachadi;Putnala chutney;Kobbari mamidikaya pachadi
15 4 1 5 Chicken pickle;Gongura chicken pickle;Mutton pickle;Prawn pickle;Fish pickle
`)
dishes('Andhra · Podi','1 tbsp',`
10 2 5 2 Kandi podi;Karivepaku podi;Idli karam podi;Nalla karam;Vellulli karam;Pappula podi;Munagaku podi;Gongura podi
10 2 3 4 Palli podi;Nuvvula podi;Kobbari karam
`)
dishes('Rice & grains','1 bowl cooked',`
150 4 42 0.5 White rice|annam biyyam steamed rice అన్నం భాతం rice;Sona masoori rice;Basmati rice
150 4 35 1.5 Brown rice;Red rice;Kerala matta rice;Hand pounded rice
150 5 35 2 Korra annam|foxtail millet;Samala annam|little millet;Arikelu rice|kodo millet;Oodala annam;Jonna annam;Sajja annam
180 5 43 1 Ragi sangati|ragi mudde రాగి సంగటి;Jonna sangati
200 6 54 10 Tamarind pulihora|chintapandu pulihora పులిహోర;Nimmakaya pulihora|lemon rice;Mamidikaya pulihora|mango rice;Kobbari annam|coconut rice;Pudina rice;Gongura rice;Karivepaku rice;Tomato rice;Vangi bath|brinjal rice;Nuvvula annam;Palli rice;Podi annam;Bagara rice;Jeera rice;Ghee rice|neyyi annam
200 7 40 6 Perugu annam|curd rice daddojanam పెరుగన్నం
200 8 42 6 Pappu annam|dal rice;Sambar rice;Bisi bele bath;Pappu pongali|ven pongal;Moong dal khichdi;Ulavacharu rice
200 6 48 8 Vegetable pulao|veg pulao;Peas pulao;Carrot rice;Capsicum rice;Vegetable fried rice;Mushroom rice
200 12 48 11 Egg fried rice;Paneer pulao;Cashew pulao
200 16 47 10 Chicken fried rice;Prawn fried rice
200 5 36 1 Ganji|rice porridge;Pazhaya sadam|fermented rice
`)
dishes('Biryani & pulao','1 plate',`
300 23 66 18 Hyderabadi chicken dum biryani|chicken biryani;Chicken fry piece biryani;Ulavacharu chicken biryani;Gongura chicken biryani;Ambur chicken biryani;Dindigul chicken biryani;Malabar chicken biryani;Chicken pulao;Kodi pulao
300 24 66 23 Mutton dum biryani|mutton biryani;Gongura mutton biryani;Keema biryani;Mutton pulao;Kakinada kunda biryani
300 21 65 14 Prawns biryani;Fish biryani;Royyala pulao
300 14 70 17 Egg biryani;Paneer biryani;Kaju paneer biryani
300 10 70 13 Vegetable biryani|veg biryani;Mushroom biryani;Kathal biryani
`)
dishes('South · Breakfast','1 piece',`
50 2.2 13 0.5 Idli|idly plain ఇడ్లీ;Ragi idli;Millet idli
65 3 17 3 Rava idli;Kanchipuram idli;Oats idli
100 5 28 3 Thatte idli;Kudumulu;Pottikkalu
85 4 22 4 Plain dosa|dosa dosai దోశ;Ragi dosa;Millet dosa;Wheat dosa;Set dosa;Atukula dosa;Sponge dosa
100 4 26 7 Rava dosa;Onion dosa;Karam dosa;Ulli dosa;Podi dosa;Ghee dosa;Paper dosa;Benne dosa
160 6 40 10 Masala dosa;Mysore masala dosa;Rava masala dosa;Onion masala dosa;Ghee karam dosa
130 11 25 9 Egg dosa;Paneer dosa
110 8 25 4 Pesarattu|pesaratu green gram dosa పెసరట్టు;Onion pesarattu;Adai dosa
190 11 43 9 Upma pesarattu|MLA pesarattu pesarattu upma
130 6 32 6 Uttapam|uttappam;Onion uttapam;Vegetable uttapam;Tomato uttapam
50 4 14 7 Garelu|medu vada gare గారెలు;Masala vada|senagapappu vada;Alasanda vada;Pesara garelu
40 2 17 6 Poori|puri పూరి;Mysore bonda;Punugulu large
25 1 8 3 Punugulu|punukulu;Gunta ponganalu|paniyaram;Mangalore bajji
70 2 20 1 Appam;Neer dosa;Idiyappam|string hopper;Pathiri
100 4 32 4 Sarva pindi;Akki rotti;Ragi rotti;Uppudu pindi cake
`)
dishes('South · Tiffin bowls','1 bowl',`
180 5 34 6 Rava upma|upma ఉప్మా;Vegetable upma;Semiya upma;Godhuma rava upma;Biyyam rava upma|uppudu pindi;Atukula upma|poha;Aval upma;Kharabath;Tomato bath;Millet upma;Oats upma;Korra upma
180 6 36 9 Pongal|khara pongal;Ghee pongali;Rava pongal
150 4 43 5 Puttu;Kappa puzhukku;Aval with coconut
200 5 26 3 Ragi java|ragi malt;Sajja java;Ragi ambali
180 6 32 3 Mini idli sambar;Sambar idli
160 7 24 9 Sambar vada;Perugu garelu|dahi vada
`)
dishes('South · Curries & sides','1 bowl',`
150 5 14 9 Avial;Cabbage thoran;Beans poriyal;Carrot poriyal;Beetroot poriyal;Cabbage poriyal;Keerai poriyal;Beans palya;Cabbage palya;Kosambari;Coconut vegetable stew;Olan;Erissery
150 8 23 7 Kadala curry;Kootu;Keerai kootu;Paruppu usili;Sundal;Chana sundal;Sagu;Green gram curry
150 4 14 7 Mor kuzhambu;Vatha kuzhambu;Kara kuzhambu;Puli kuzhambu;Ennai kathirikai;Pineapple pachadi;Pulissery;Theeyal;Bendekayi gojju
150 23 7 15 Chicken Chettinad;Kerala chicken stew;Chicken sukka;Kerala fish molee;Meen kuzhambu;Malabar prawn curry;Kori gassi
150 25 6 21 Chicken ghee roast;Mutton sukka;Kerala beef fry;Coorg pandi curry
`)
dishes('North · Breads & breakfast','1 piece',`
35 3 18 1 Roti|chapati chapathi phulka చపాతీ
55 4 27 2 Jowar roti|jonna rotte;Bajra roti|sajja rotte;Ragi roti;Makki ki roti;Tandoori roti
75 6 38 4 Plain naan;Kulcha;Missi roti
85 6 39 9 Butter naan;Garlic naan;Lachha paratha;Malabar parotta;Plain paratha;Bhatura
120 6 42 10 Aloo paratha;Gobi paratha;Mooli paratha;Methi paratha;Onion paratha;Amritsari kulcha
120 12 35 13 Paneer paratha;Egg paratha
90 7 20 5 Besan chilla;Moong dal chilla
`)
dishes('North · Curries','1 bowl',`
150 9 25 6 Rajma masala|rajma;Chole masala|chana masala chole;Dal tadka;Dal fry;Kala chana;Panchmel dal;Lobia masala
150 8 21 11 Dal makhani;Kadhi pakora;Dum aloo
150 12 11 17 Palak paneer;Matar paneer;Kadai paneer;Saag paneer;Paneer bhurji;Paneer tikka masala
150 12 14 21 Paneer butter masala;Shahi paneer;Malai kofta;Paneer lababdar
150 4 17 7 Aloo gobi;Jeera aloo;Bhindi masala;Baingan bharta;Aloo palak;Aloo matar;Sarson ka saag;Mix veg sabzi;Lauki sabzi;Tinda masala
150 21 9 18 Butter chicken|murgh makhani;Chicken tikka masala;Chicken korma;Rogan josh;Kadai chicken
150 30 5 10 Tandoori chicken;Chicken tikka;Chicken seekh kebab;Fish tikka
150 5 10 4 Cucumber raita;Onion raita;Plain curd|perugu dahi yogurt పెరుగు
`)
dishes('Meals · Lunch & dinner','1 plate',`
450 16 91 15 Andhra veg meals (rice, pappu, kura, curd)|thali
500 32 90 22 Andhra chicken meals (rice, kodi kura, dal, curd)
450 29 83 16 Andhra fish meals (rice, fish pulusu, vegetables)
400 13 81 12 Rice with tomato pappu and ghee;Rice with sambar and poriyal;Rajma chawal;Chole chawal;Kadhi chawal
350 14 63 10 Two chapatis with dal;Two rotis with sabzi and curd
350 20 61 20 Two chapatis with paneer curry
350 30 60 16 Two chapatis with chicken curry
450 18 93 19 South Indian thali;North Indian veg thali;Kerala sadya small plate
300 12 58 12 Three idlis with sambar and chutney;Two dosas with chutney
300 13 66 24 Chole bhature;Poori masala;Pav bhaji
`)
dishes('Snacks & sweets','1 piece',`
75 4 22 9 Mirchi bajji|mirapakaya bajji;Aloo bonda;Samosa;Kachori;Bread pakora
40 2 21 6 Ariselu;Pootharekulu|putharekulu;Kakinada kaja;Madatha kaja;Boondi laddu;Sunnundalu;Rava laddu;Mysore pak;Gulab jamun;Jalebi;Bobbatlu small
75 5 40 8 Bobbatlu|puran poli;Burelu|poornam boorelu;Unniyappam large
`)
dishes('Snacks & sweets','1 serving',`
50 5 26 15 Murukulu|chakli;Chegodilu;Janthikalu;Andhra mixture;Kara boondi;Onion pakodi;Ribbon pakoda
150 5 34 6 Semiya payasam;Paramannam;Bellam pongali;Kesari bath;Carrot halwa;Rice kheer
120 5 31 6 Bhel puri;Pani puri;Dahi puri;Papdi chaat
`)
dishes('Extras','1 tsp',`
5 0 0 5 Ghee|neyyi నెయ్యి;Cooking oil|oil
4 0 4 0 Sugar
`)
dishes('Extras','1 piece',`
12 2 7 0.5 Roasted papad|appadam
15 2 7 4 Fried papad|appadam vadiyalu
`)
function foodNorm(x){
 return x.toLowerCase().replace(/koora|curry/g,'kura').replace(/fry/g,'vepudu').replace(/idlys?|idlis/g,'idli').replace(/dosas/g,'dosa').replace(/chapatis/g,'chapati').replace(/[^a-z0-9\u0c00-\u0c7f]+/g,' ').trim()
}
function foodRank(x,q){
 if(!q)return 1
 const name=foodNorm(x.name),alias=foodNorm(x.alias||'')
 if(name===q)return 10
 if(name.startsWith(q))return 8
 if(name.includes(q))return 7
 if(alias.split(' ').includes(q)||alias===q)return 6
 return q.split(' ').every(w=>(name+' '+alias).includes(w))?4:0
}
function portion(x,quantity,byWeight){
 const factor=byWeight?quantity/x.grams:quantity
 const v={...x,unit:byWeight?quantity+' g':quantity===1?x.unit:quantity+' × '+x.unit}
 for(const k of ['kcal','p','c','f'])v[k]=Math.round(x[k]*factor*10)/10
 if(x.grams)v.grams=x.grams*factor
 return v
}
function regionalText(q){
 const items=[],all=[...loadCustomFoods(),...regionalFoods,...DEFAULT_INDIAN_FOODS]
 let meal=MEALS.find(m=>new RegExp('\\b'+m+'\\b','i').test(q))||mealNow()
 for(let part of q.toLowerCase().split(/[,;+\n]|\band\b|\bwith\b/)){
 const slot=MEALS.find(m=>part.includes(m.toLowerCase()))
 if(slot)meal=slot
 part=part.replace(/\b(i|ate|had|log|for|today|yesterday|breakfast|lunch|dinner|snacks|of|a|an)\b|:/g,' ').trim()
 if(!part)continue
 const amount=part.match(/(\d+(?:\.\d+)?)\s*(grams?|gms?|g\b|bowls?|katoris?|pieces?|plates?|pcs?\b|x\b)?/i)
 const name=foodNorm(part.replace(amount?.[0]||'',''))
 if(!name)return null
 const found=all.find(x=>foodNorm(x.name)===name)||all.find(x=>foodNorm(x.alias||'')===name)||regionalFoods.find(x=>foodRank(x,name)>=6)
 if(!found)return null
 const grams=amount?.[2]?.startsWith('g'),n=amount?+amount[1]:1
 if(!(n>0)||grams&&!found.grams)return null
 items.push({...portion(found,n,grams),meal})
 }
 return items.length?items:null
}
function foodPicker(){
 const all=[...loadCustomFoods(),...regionalFoods,...DEFAULT_INDIAN_FOODS]
 const groups=['All foods',...new Set(all.map(x=>x.cat||'Other'))]
 const cart=new Map()
 sheet('Offline food library',choices('foodSlot','Meal',MEALS,mealNow())+field('foodSearch','Find a dish','','search','placeholder="Try pulihora, pappu, dosa…"')+choices('foodGroup','Browse',groups)+'<div id="foodRows"></div><div id="basket"></div><small>Approximate cooked servings. Oil and recipes vary. Add a meal plate or its parts to avoid double counting.</small><br><button type="button" class="pill" id="newDish">+ Homemade dish</button>',()=>{
 if(cart.size)reviewMeal([...cart.values()].map(x=>({...x,meal:MEALS[$('foodSlot').value]})),dietState.isoDate)
 return false
 },'Review')
 const submit=$('sheet').querySelector('.btn-accent')
 function draw(){
 const query=foodNorm($('foodSearch').value),group=+$('foodGroup').value
 const matches=all.map((x,i)=>({x,i,rank:foodRank(x,query)})).filter(({x,rank})=>rank&&(!group||(x.cat||'Other')===groups[group])).sort((a,b)=>b.rank-a.rank)
 $('foodRows').innerHTML=matches.map(({x,i})=>'<button class="foodLine" type="button" data-i="'+i+'" aria-pressed="'+cart.has(i)+'"><span>'+safe(x.name)+'<small>'+safe(x.unit)+'</small></span><b>'+x.kcal+' kcal '+(cart.has(i)?'✓':'+')+'</b></button>').join('')||'<p>No matches. Try All foods or save your own dish.</p>'
 $('foodRows').scrollTop=0
 }
 function totals(){
 submit.disabled=!cart.size;submit.textContent='Review ('+cart.size+')'
 $('basket').innerHTML=[...cart].map(([i,x])=>'<button type="button" class="pill" data-i="'+i+'">'+safe(x.name)+' ×</button>').join('')
 }
 $('foodRows').onclick=$('basket').onclick=e=>{
 const button=e.target.closest('button');if(!button)return
 const i=+button.dataset.i
 if(cart.has(i))cart.delete(i);else cart.set(i,all[i])
 const row=$('foodRows').querySelector('[data-i="'+i+'"]')
 if(row){row.setAttribute('aria-pressed',cart.has(i));row.lastChild.textContent=all[i].kcal+' kcal '+(cart.has(i)?'✓':'+')}
 totals()
 }
 $('foodSearch').oninput=$('foodGroup').onchange=draw
 $('foodSearch').onkeydown=e=>{if(e.key==='Enter')e.preventDefault()}
 $('newDish').onclick=()=>{if(!cart.size||confirm('Clear the selection to create a dish?'))recipe()}
 draw();totals();$('sheet').scrollTop=0
}
