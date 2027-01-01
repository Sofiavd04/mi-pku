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
Verdura|Patatas fritas de bolsa|169677|papa chips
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
Cereal|Arroz blanco cocido|RICE|
Cereal|Arroz integral cocido|169704|
Cereal|Cruasán|174987|
Cereal|Cuscús cocido|169700|
Cereal|Fideos de arroz cocidos|168914|
Cereal|Galletas María|171867|
Cereal|Harina de trigo|169761|
Cereal|Maicena|169698|almidón fécula
Cereal|Pan blanco de molde|174924|
Cereal|Pan de barra|172675|baguette
Cereal|Pan integral de molde|172688|
Cereal|Pasta cocida|168928|macarrones espaguetis
Cereal|Quinoa cocida|168917|
Cereal|Tapioca seca|169717|
Cereal|Tortilla de maíz|175036|
Cereal|Tortitas de arroz integral|170250|
Animal|Atún en aceite escurrido|TUNA|
Animal|Bacalao cocinado|171956|
Animal|Huevo cocido|173424|
Animal|Huevo frito|173423|
Animal|Jamón cocido en lonchas|173864|york
Animal|Pechuga de pollo asada|171477|
Animal|Salmón crudo|175167|
Animal|Ternera picada cocinada|174031|carne vaca hamburguesa
Lácteo|Helado de vainilla|167575|
Lácteo|Leche desnatada|171269|
Lácteo|Leche entera|171265|
Lácteo|Leche semidesnatada|171267|
Lácteo|Mantequilla|173430|
Lácteo|Nata para montar|170859|
Lácteo|Queso crema|173418|
Lácteo|Queso de cabra tierno|173435|
Lácteo|Queso feta|173420|
Lácteo|Queso gouda|171241|
Lácteo|Queso parmesano|170848|
Lácteo|Yogur natural entero|171284|
Legumbre|Alubias blancas cocidas|175203|judía
Legumbre|Garbanzos cocidos|173757|
Legumbre|Hummus casero|172454|
Legumbre|Lentejas cocidas|172421|
Legumbre|Tofu firme|174290|soja
Fruto seco|Almendras|170567|
Fruto seco|Anacardos|170162|
Fruto seco|Cacahuetes|172430|maní
Fruto seco|Nueces|170187|
Otro|Aceite de oliva|171413|
Otro|Aceitunas negras|169094|
Otro|Aceitunas verdes|169096|
Otro|Azúcar|169655|
Otro|Bebida de almendra sin azúcar|174832|leche
Otro|Bebida de arroz sin azúcar|171942|leche
Otro|Cacao puro en polvo|169593|
Otro|Café solo|171890|
Otro|Chocolate con leche|167587|
Otro|Chocolate negro 70 a 85 %|170273|
Otro|Kétchup|168556|
Otro|Mayonesa|171009|
Otro|Mermelada|169641|
Otro|Miel|169640|
Otro|Mostaza|172234|
Otro|Nubes de azúcar|167995|malvavisco
Otro|Salsa de soja|174277|
Otro|Salsa de tomate en lata|170054|
Otro|Zumo de manzana|173933|
Otro|Zumo de naranja natural|169098|'''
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
    o.append((n,p,None if f is None else round(f*1000),i,a))
    r=f*1000/p if f and p else None
    print(f'{n} | {D[i][:70]} | {p} | {f} |',f'{r:.0f}' if r else '-', '<<<' if r and not 20<=r<=75 else '')
assert len({x[0] for x in o})==len(o)
import locale,unicodedata
o.sort(key=lambda x:unicodedata.normalize('NFD',x[0]).encode('ascii','ignore').lower())
src=open('data.js').read();meals=src[src.index('const MEALS'):]
with open('data.js','w') as w:
    w.write('''// Fuente: U.S. Department of Agriculture, Agricultural Research Service. FoodData Central, SR Legacy (abril de 2018).
// fdc.nal.usda.gov. Dominio público (CC0 1.0). Archivo generado con herramientas/alimentos.py: no editar a mano.
// [nombre, proteína en g por 100 g, fenilalanina en mg por 100 g o null si USDA no la da, identificador FDC, otros nombres]
const FOODS = [
''')
    w.write(',\n'.join('  '+json.dumps(x,ensure_ascii=False) for x in o))
    w.write('\n].map(([n, p, f, id, a]) => ({ n, p, f, id, a }));\n'+meals)
print(len(o),sum(x[2] is None for x in o))
