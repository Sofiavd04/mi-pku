# Uso, desde la raíz: python3 herramientas/alimentos.py CARPETA
# CARPETA: el CSV de SR Legacy descomprimido (https://fdc.nal.usda.gov/download-datasets)
import csv,glob,json,sys
M=''' # categoria|nombre|fdc|alias
Fruta|Aguacate|171705|palta
Fruta|Albaricoque|171697|damasco
Fruta|Arándanos|171711|
Fruta|Caqui|169941|
Fruta|Cerezas|171719|
Fruta|Ciruela|169949|
Fruta|Dátil|168191|
Fruta|Frambuesas|167755|
Fruta|Fresas|167762|frutilla
Fruta|Granada|169134|
Fruta|Higo fresco|173021|
Fruta|Higo seco|174665|
Fruta|Kiwi|168153|
Fruta|Limón|167746|
Fruta|Mandarina|169105|
Fruta|Mango|169910|
Fruta|Manzana con piel|171688|
Fruta|Manzana sin piel|171689|
Fruta|Melocotón|169928|durazno
Fruta|Melón|169092|
Fruta|Membrillo crudo|168163|
Fruta|Moras|173946|
Fruta|Naranja|169097|
Fruta|Nectarina|169914|
Fruta|Papaya|169926|
Fruta|Pera|169118|
Fruta|Piña|169124|ananá
Fruta|Plátano|173944|banana
Fruta|Pomelo|174673|
Fruta|Sandía|167765|
Fruta|Uvas|174683|
Fruta|Uvas pasas|168165|
Fruta|Compota de manzana sin azúcar|171695|
Verdura|Acelgas cocidas|170401|
Verdura|Ajo|169230|
Verdura|Alcachofa cocida|168386|
Verdura|Apio|169988|
Verdura|Berenjena cocida|169229|
Verdura|Berros|170068|
Verdura|Boniato cocido|168484|batata
Verdura|Brócoli cocido|169967|
Verdura|Brócoli crudo|170379|
Verdura|Calabacín cocido|169292|
Verdura|Calabacín crudo|169291|
Verdura|Calabaza cocida|168449|
Verdura|Cebolla cocida|170001|
Verdura|Cebolla cruda|170000|
Verdura|Champiñón cocido|169252|seta
Verdura|Champiñón crudo|169251|seta
Verdura|Chirivía cocida|170009|
Verdura|Col cocida|169976|repollo
Verdura|Col lombarda|169977|
Verdura|Coles de Bruselas cocidas|169971|
Verdura|Coliflor cocida|170397|
Verdura|Endibia o escarola|168412|
Verdura|Espárragos cocidos|168390|
Verdura|Espinacas cocidas|168463|
Verdura|Espinacas crudas|168462|
Verdura|Guisantes cocidos|170420|
Verdura|Hinojo|169385|
Verdura|Judías verdes cocidas|169141|habichuela
Verdura|Lechuga iceberg|169248|
Verdura|Lechuga romana|169247|
Verdura|Maíz dulce en lata|169347|
Verdura|Nabo cocido|170058|
Verdura|Patata asada sin piel|170033|papa
Verdura|Patata cocida sin piel|BOIL|papa
Platos y salsas|Patatas fritas de bolsa|169677|papa chips
Verdura|Pepino con piel|168409|
Verdura|Pepino sin piel|169225|
Verdura|Perejil|170416|
Verdura|Pimiento rojo|170108|
Verdura|Pimiento verde|170427|
Verdura|Puerro cocido|168426|
Verdura|Rábano|169276|
Verdura|Remolacha cocida|169146|
Verdura|Rúcula|169387|
Verdura|Tomate|170457|
Verdura|Tomate triturado en lata|170460|
Verdura|Yuca cruda|169985|mandioca
Verdura|Zanahoria cocida|170394|
Verdura|Zanahoria cruda|170393|
Pan y cereales|Arroz blanco cocido|RICE|
Pan y cereales|Arroz integral cocido|169704|
Dulces|Cruasán|174987|
Pan y cereales|Cuscús cocido|169700|
Pan y cereales|Fideos de arroz cocidos|168914|
Dulces|Galletas María|171867|
Pan y cereales|Harina de trigo|169761|
Pan y cereales|Maicena|169698|almidón fécula
Pan y cereales|Pan blanco de molde|174924|
Pan y cereales|Pan de barra|172675|baguette
Pan y cereales|Pan integral de molde|172688|
Pan y cereales|Pasta cocida|168928|macarrones espaguetis
Pan y cereales|Quinoa cocida|168917|
Pan y cereales|Tapioca seca|169717|
Pan y cereales|Tortilla de maíz|175036|
Pan y cereales|Tortitas de arroz integral|170250|
Pescado y marisco|Atún en aceite escurrido|TUNA|
Pescado y marisco|Bacalao cocinado|171956|
Huevos y lácteos|Huevo cocido|173424|
Huevos y lácteos|Huevo frito|173423|
Carne|Jamón cocido en lonchas|173864|york
Carne|Pechuga de pollo asada|171477|
Pescado y marisco|Salmón crudo|175167|
Carne|Ternera picada cocinada|174031|carne vaca hamburguesa
Dulces|Helado de vainilla|167575|
Huevos y lácteos|Leche desnatada|171269|
Huevos y lácteos|Leche entera|171265|
Huevos y lácteos|Leche semidesnatada|171267|
Huevos y lácteos|Mantequilla|173430|
Huevos y lácteos|Nata para montar|170859|
Huevos y lácteos|Queso crema|173418|
Huevos y lácteos|Queso de cabra tierno|173435|
Huevos y lácteos|Queso feta|173420|
Huevos y lácteos|Queso gouda|171241|
Huevos y lácteos|Queso parmesano|170848|
Huevos y lácteos|Yogur natural entero|171284|
Legumbres y soja|Alubias blancas cocidas|175203|judía
Legumbres y soja|Garbanzos cocidos|173757|
Platos y salsas|Hummus casero|172454|
Legumbres y soja|Lentejas cocidas|172421|
Legumbres y soja|Tofu firme|174290|soja
Frutos secos|Almendras|170567|
Frutos secos|Anacardos|170162|
Frutos secos|Cacahuetes|172430|maní
Frutos secos|Nueces|170187|
Platos y salsas|Aceite de oliva|171413|
Platos y salsas|Aceitunas negras|169094|
Platos y salsas|Aceitunas verdes|169096|
Dulces|Azúcar|169655|
Bebidas|Bebida de almendra sin azúcar|174832|leche
Bebidas|Bebida de arroz sin azúcar|171942|leche
Dulces|Cacao puro en polvo|169593|
Bebidas|Café solo|171890|
Dulces|Chocolate con leche|167587|
Dulces|Chocolate negro 70 a 85 %|170273|
Platos y salsas|Kétchup|168556|
Platos y salsas|Mayonesa|171009|
Dulces|Mermelada|169641|
Dulces|Miel|169640|
Platos y salsas|Mostaza|172234|
Dulces|Nubes de azúcar|167995|malvavisco
Platos y salsas|Salsa de soja|174277|
Platos y salsas|Salsa de tomate en lata|170054|
Bebidas|Zumo de manzana|173933|
Bebidas|Zumo de naranja natural|169098|
Pescado y marisco|Gambas cocidas|175180|langostino camarón marisco
Pescado y marisco|Gambas crudas|175179|langostino camarón marisco
Pescado y marisco|Cangrejo cocido|174205|marisco
Pescado y marisco|Cangrejo de río cocido|174207|marisco
Pescado y marisco|Bogavante cocido|174209|langosta marisco
Pescado y marisco|Palitos de cangrejo|174203|surimi
Pescado y marisco|Mejillones cocidos|174217|marisco
Pescado y marisco|Almejas cocidas|171975|marisco
Pescado y marisco|Vieiras cocidas|167742|marisco
Pescado y marisco|Calamares crudos|174223|marisco
Pescado y marisco|Calamares fritos|171982|marisco rabas
Pescado y marisco|Pulpo cocido|174249|marisco
Pescado y marisco|Sepia cocida|172010|marisco choco
Pescado y marisco|Salmón cocinado|175168|plancha horno
Pescado y marisco|Salmón ahumado|173687|
Pescado y marisco|Pescadilla o merlán cocinado|175161|merluza pescado blanco
Pescado y marisco|Lenguado cocinado|174197|gallo pescado blanco
Pescado y marisco|Lubina cocinada|173694|
Pescado y marisco|Rodaballo cocinado|174245|
Pescado y marisco|Rape cocinado|171996|
Pescado y marisco|Trucha cocinada|173718|
Pescado y marisco|Caballa cocinada|175120|
Pescado y marisco|Tilapia cocinada|175177|
Pescado y marisco|Pez espada cocinado|173704|emperador
Pescado y marisco|Atún fresco cocinado|173707|bonito
Pescado y marisco|Atún al natural escurrido|173709|lata
Pescado y marisco|Sardinas en aceite escurridas|175139|lata
Pescado y marisco|Anchoas en aceite escurridas|174183|lata
Pescado y marisco|Boquerones crudos|174182|anchoa
Pescado y marisco|Varitas de pescado|174195|merluza empanado
Carne|Muslo de pollo asado sin piel|172388|contramuslo
Carne|Alitas de pollo asadas sin piel|172392|
Carne|Nuggets de pollo|172111|empanado
Carne|Pechuga de pavo asada|174516|
Carne|Fiambre de pavo|172941|lonchas
Carne|Lomo de cerdo asado|168233|
Carne|Solomillo de cerdo asado|168250|
Carne|Costillas de cerdo asadas|169178|
Carne|Carne picada de cerdo cocinada|167903|
Carne|Filete de ternera a la plancha|172171|solomillo vaca bistec
Carne|Chuleta de cordero cocinada|172492|
Carne|Conejo asado|172522|
Carne|Pato asado sin piel|172411|
Carne|Beicon cocinado|168322|panceta bacon
Carne|Salchicha tipo frankfurt|172968|perrito
Carne|Salami|172938|salchichón embutido
Carne|Mortadela|174573|embutido
Carne|Paté de hígado|172930|foie
Carne|Chorizo crudo|173859|embutido
Huevos y lácteos|Tortilla francesa|172185|huevo
Huevos y lácteos|Huevos revueltos|172187|huevo
Huevos y lácteos|Clara de huevo cruda|172183|
Huevos y lácteos|Yema de huevo cruda|172184|
Huevos y lácteos|Queso azul|172175|
Huevos y lácteos|Queso brie|172177|
Huevos y lácteos|Queso edam|173419|bola
Huevos y lácteos|Queso emmental o suizo|171251|
Huevos y lácteos|Queso mozzarella|170845|
Huevos y lácteos|Queso ricotta|170851|requesón
Huevos y lácteos|Queso cottage|172179|requesón queso fresco
Huevos y lácteos|Yogur griego natural entero|171304|
Huevos y lácteos|Leche de cabra|171278|
Huevos y lácteos|Leche condensada|171275|
Huevos y lácteos|Batido de chocolate|170879|leche
Huevos y lácteos|Nata agria|171257|crema
Huevos y lácteos|Margarina|172347|
Legumbres y soja|Alubias rojas cocidas|175194|judía frijol
Legumbres y soja|Alubias negras cocidas|173735|judía frijol
Legumbres y soja|Habas cocidas|170378|
Legumbres y soja|Altramuces cocidos|172424|
Legumbres y soja|Edamame cocido|169283|soja
Legumbres y soja|Bebida de soja|172446|leche
Frutos secos|Avellanas|170581|
Frutos secos|Pistachos|170184|
Frutos secos|Piñones|170591|
Frutos secos|Crema de cacahuete|172470|mantequilla maní
Frutos secos|Pipas de girasol|170562|semilla
Frutos secos|Semillas de chía|170554|
Frutos secos|Semillas de lino|169414|
Frutos secos|Semillas de sésamo|170150|
Frutos secos|Coco fresco|170169|
Frutos secos|Coco rallado seco|170170|
Fruta|Chirimoya|173953|
Fruta|Níspero|169908|
Fruta|Lichi|169086|
Fruta|Lima|168155|
Fruta|Maracuyá|169108|fruta de la pasión
Fruta|Grosellas|173964|
Fruta|Arándanos rojos secos|171723|
Fruta|Orejones de albaricoque|173941|
Fruta|Ciruelas pasas|168162|
Fruta|Melocotón en almíbar escurrido|168181|
Fruta|Piña en su jugo escurrida|167767|
Fruta|Macedonia en lata|174668|cóctel fruta
Verdura|Alcachofa cruda|169205|
Verdura|Apionabo crudo|170400|
Verdura|Berenjena cruda|169228|
Verdura|Seta ostra cruda|168580|seta
Verdura|Calabaza asada|169296|cacahuete butternut
Verdura|Cebolleta|170005|cebolla tierna
Verdura|Chalota|170499|
Verdura|Champiñón en lata|169254|seta
Verdura|Chucrut|169279|col
Verdura|Cogollos o lechuga mantecosa|168429|
Verdura|Col china|169979|repollo
Verdura|Coliflor cruda|169986|
Verdura|Espárragos en lata|169207|
Verdura|Judías verdes en lata|169143|habichuela
Verdura|Kale cocido|169238|col rizada
Verdura|Lechuga de hoja verde|169249|
Verdura|Maíz en mazorca cocido|169999|
Verdura|Menestra de verduras cocida|170472|mezcla
Verdura|Nabo sueco cocido|168455|colinabo
Verdura|Ñame cocido|170072|
Verdura|Palmitos en lata|168569|
Verdura|Pepinillos|168558|encurtido
Verdura|Pimiento amarillo|169383|
Verdura|Pimiento rojo cocido|170110|asado
Verdura|Plátano macho cocido|168216|
Verdura|Puerro crudo|169246|
Verdura|Puré de patata con leche|170493|papa
Verdura|Patatas fritas al horno|169264|papa congeladas
Verdura|Quingombó cocido|169261|okra
Verdura|Achicoria roja|168564|radicchio
Verdura|Brotes de judía mungo|169957|soja germinados
Verdura|Tirabeques cocidos|170011|guisante
Verdura|Tomate seco en aceite|169384|
Verdura|Albahaca fresca|172232|
Verdura|Jengibre|169231|
Pan y cereales|Arroz inflado|173912|cereales desayuno
Pan y cereales|Copos de maíz|174648|cereales desayuno corn flakes
Pan y cereales|Granola casera|171646|muesli cereales desayuno
Pan y cereales|Gachas de avena con agua|173905|porridge
Pan y cereales|Cebada cocida|170285|
Pan y cereales|Mijo cocido|168871|
Pan y cereales|Bulgur cocido|170287|
Pan y cereales|Fideos de huevo cocidos|168926|pasta tallarines
Pan y cereales|Pasta sin gluten de maíz cocida|168900|
Pan y cereales|Harina de maíz|169748|
Pan y cereales|Pan de centeno|172684|
Pan y cereales|Pan de pita|174915|
Pan y cereales|Pan de hamburguesa|172796|
Pan y cereales|Pan rallado|174928|
Pan y cereales|Pan sin gluten de tapioca y arroz|174101|
Pan y cereales|Biscotes|174981|pan tostado
Pan y cereales|Palitos de pan|174929|picos colines
Pan y cereales|Tortilla de trigo|175037|fajita
Pan y cereales|Galletas saladas|172746|crackers
Pan y cereales|Hojaldre horneado|172738|
Dulces|Bizcocho|172707|
Dulces|Magdalena de arándanos|172767|muffin
Dulces|Dónut glaseado|174992|rosquilla
Dulces|Gofre|175039|
Dulces|Tortitas|175009|panqueque crepe
Dulces|Tarta de manzana|175011|
Dulces|Tarta de queso|172711|
Dulces|Tarta de chocolate|172697|bizcocho
Dulces|Flan de huevo|167574|
Dulces|Arroz con leche|168782|
Dulces|Natillas de chocolate|168778|pudin
Dulces|Gelatina preparada con azúcar|169596|
Dulces|Galletas rellenas de chocolate|172718|oreo
Dulces|Chocolate blanco|167571|
Dulces|Crema de cacao y avellanas|168000|nocilla nutella
Dulces|Caramelos duros|167990|golosina
Dulces|Caramelos blandos de leche|167974|toffee
Dulces|Gominolas sin gelatina|167989|golosina chuches
Dulces|Helado de chocolate|168809|
Dulces|Helado de fresa|168810|
Dulces|Polo de hielo|168813|helado
Dulces|Sirope de arce|169661|
Bebidas|Bebida de coco|174116|leche
Bebidas|Agua de coco|170174|
Bebidas|Té|173227|infusión
Bebidas|Refresco de cola con azúcar|174852|
Bebidas|Refresco de naranja con azúcar|174854|
Bebidas|Zumo de pomelo|173039|
Bebidas|Zumo de tomate|170545|
Bebidas|Zumo de zanahoria|170491|
Bebidas|Cerveza|168746|
Bebidas|Vino tinto|173190|
Platos y salsas|Pizza de queso|172041|
Platos y salsas|Hamburguesa con pan|170693|
Platos y salsas|Lasaña de carne|172114|
Platos y salsas|Lasaña de verduras|172106|
Platos y salsas|Macarrones con queso|173342|pasta
Platos y salsas|Espaguetis con salsa de carne|172089|pasta boloñesa
Platos y salsas|Falafel|172455|garbanzo
Platos y salsas|Rollito de verduras|172105|primavera
Platos y salsas|Aros de cebolla|170697|
Platos y salsas|Ensaladilla de patata|169269|papa ensalada
Platos y salsas|Ensalada de col|169026|coleslaw
Platos y salsas|Sopa de fideos con pollo|172909|
Platos y salsas|Sopa de tomate|171176|crema
Platos y salsas|Sopa minestrone|172913|verduras
Platos y salsas|Caldo de pollo|174536|sopa
Platos y salsas|Caldo de verduras|171583|sopa
Platos y salsas|Palomitas|167959|maíz
Platos y salsas|Aceite de girasol|171025|
Platos y salsas|Vinagre|172240|
Platos y salsas|Salsa barbacoa|174523|
Platos y salsas|Salsa tártara|171826|
Platos y salsas|Alcaparras|172238|
Platos y salsas|Sal|173468|'''
b=glob.glob(sys.argv[1]+'/**/food.csv',recursive=True)[0][:-8]
D={r['fdc_id']:r['description'] for r in csv.DictReader(open(b+'food.csv'))}
N={}
for r in csv.DictReader(open(b+'food_nutrient.csv')):
    if r['nutrient_id'] in('1003','1217'):N.setdefault(r['fdc_id'],{})[r['nutrient_id']]=float(r['amount'])
def one(*w):
    c=[i for i,d in D.items() if all(x in d for x in w)]
    assert len(c)==1,[(i,D[i]) for i in c];return c[0]
S={'BOIL':one('Potatoes, boiled, cooked without skin, flesh, without salt'),
'RICE':one('Rice, white, long-grain, regular, unenriched, cooked without salt'),
'TUNA':one('Fish, tuna, light, canned in oil, drained solids')if sum('Fish, tuna, light, canned in oil, drained solids' in d for d in D.values())==1 else one('Fish, tuna, light, canned in oil, without salt, drained solids')}
o=[]
for l in M.split('\n')[1:]:
    c,n,i,a=l.split('|');i=S.get(i,i);p=N[i]['1003'];f=N[i].get('1217')
    if f is not None and p>.1 and f*1000/p<10:f=None  # dato de fenilalanina incoherente con la proteína
    o.append((n,p,None if f is None else round(f*1000),i,a,c))
    r=f*1000/p if f and p else None
    print(f'{n} | {D[i][:70]} | {p} | {f} |',f'{r:.0f}' if r else '-', '<<<' if r and not 20<=r<=75 else '')
assert len({x[0] for x in o})==len(o)
import locale,unicodedata
o.sort(key=lambda x:unicodedata.normalize('NFD',x[0]).encode('ascii','ignore').lower())
src=open('data.js').read();meals=src[src.index('const MEALS'):]
with open('data.js','w') as w:
    w.write('''// Fuente: U.S. Department of Agriculture, Agricultural Research Service. FoodData Central, SR Legacy (abril de 2018).
// fdc.nal.usda.gov. Dominio público (CC0 1.0). Archivo generado con herramientas/alimentos.py: no editar a mano.
// [nombre, proteína en g por 100 g, fenilalanina en mg por 100 g o null si USDA no la da, identificador FDC, otros nombres, grupo]
const FOODS = [
''')
    w.write(',\n'.join('  '+json.dumps(x,ensure_ascii=False) for x in o))
    w.write('\n].map(([n, p, f, id, a, c]) => ({ n, p, f, id, a, c }));\n'+meals)
print(len(o),sum(x[2] is None for x in o))
