"""Generate the fictional demo doctors and patient reviews for the information-dense design.

Everything here is invented for a design preview: names, clinics, ratings and reviews.
Output is deterministic (fixed seed) so rebuilding produces the same people and images.

Usage: python tools/demo/generate_people.py   (run from the site folder after export-data.mjs)
"""
import json, random, re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CACHE = Path(__file__).resolve().parent / ".cache"
OUT = ROOT / "src" / "data" / "cn" / "generated"
OUT.mkdir(parents=True, exist_ok=True)

SPECS = json.loads((CACHE / "specialties.json").read_text(encoding="utf-8"))
CITIES = json.loads((ROOT / "src" / "data" / "cn" / "cities.json").read_text(encoding="utf-8"))
CITY = {c["slug"]: c for c in CITIES}
R = random.Random(20261208)

# ---------------------------------------------------------------- doctor placement
PLACES = {
    "health-checkups": "beijing shanghai shenzhen guangzhou sanya boao xiamen qingdao dalian harbin hangzhou chengdu kunming urumqi",
    "bariatric": "shanghai beijing guangzhou chengdu shenzhen wuhan",
    "cardiology": "beijing shanghai wuhan guangzhou xian chengdu nanjing harbin urumqi kunming",
    "dentistry": "shenzhen guangzhou zhuhai shanghai beijing chengdu xiamen dalian qingdao harbin kunming nanning sanya hangzhou chongqing fuzhou xian shenyang",
    "dermatology": "shanghai beijing guangzhou hangzhou chengdu shenzhen",
    "fertility-clinic": "changsha guangzhou shanghai beijing shenzhen nanning kunming wuhan nanjing",
    "general-surgery": "beijing shanghai guangzhou chengdu wuhan tianjin zhengzhou kunming",
    "gynecology": "shanghai beijing guangzhou shenzhen chengdu hangzhou nanning fuzhou",
    "hair-transplant": "guangzhou shenzhen shanghai chengdu beijing hangzhou",
    "maxillofacial": "shanghai beijing chengdu xian",
    "aesthetics": "shanghai chengdu shenzhen hangzhou sanya zhuhai",
    "neurosurgery": "beijing shanghai tianjin guangzhou wuhan chengdu xian",
    "nuclear-medicine": "shanghai beijing guangzhou",
    "oncology": "shanghai beijing guangzhou tianjin boao zhengzhou chengdu hangzhou harbin wuhan nanning urumqi",
    "ophthalmologist": "beijing guangzhou shanghai tianjin xian shenyang harbin urumqi kunming hangzhou boao xiamen",
    "orthopedist": "beijing shanghai guangzhou xian qingdao dalian chengdu chongqing wuhan tianjin harbin urumqi kunming shenyang zhengzhou shenzhen",
    "otolaryngology": "beijing shanghai guangzhou chengdu wuhan shenyang",
    "pediatric-surgery": "chongqing shanghai beijing",
    "plastic-surgery": "shanghai beijing chengdu hangzhou shenzhen guangzhou xian chongqing changsha nanjing",
    "traditional-chinese-medicine": "beijing chengdu guangzhou hangzhou shanghai nanjing xian kunming sanya haikou harbin suzhou",
    "rehabilitation": "qingdao dalian sanya haikou boao kunming beijing shanghai",
    "urology": "beijing shanghai guangzhou wuhan tianjin changsha shenyang zhengzhou",
    "vascular-surgery": "shanghai beijing wuhan suzhou",
}

CLINIC_SUFFIX = {
    "health-checkups": ["Health Checkup Center", "Executive Health Center", "Preventive Health Center"],
    "bariatric": ["Bariatric Surgery Center", "Metabolic Surgery Center"],
    "cardiology": ["Heart Center", "Cardiovascular Center", "Heart Clinic"],
    "dentistry": ["Dental Clinic", "Dental Center", "Dental Studio", "Implant & Dental Center"],
    "dermatology": ["Skin Clinic", "Dermatology Center"],
    "fertility-clinic": ["Fertility Center", "Reproductive Medicine Center", "IVF Center"],
    "general-surgery": ["Surgical Center", "Minimally Invasive Surgery Center"],
    "gynecology": ["Women's Clinic", "Gynecology Center", "Women's Health Center"],
    "hair-transplant": ["Hair Clinic", "Hair Restoration Center"],
    "maxillofacial": ["Oral & Maxillofacial Center", "Face & Jaw Center"],
    "aesthetics": ["Aesthetic Clinic", "Medical Aesthetics Center"],
    "neurosurgery": ["Neuroscience Center", "Neurosurgery Center"],
    "nuclear-medicine": ["PET-CT Center", "Nuclear Medicine Center"],
    "oncology": ["Cancer Center", "Oncology Center", "Proton & Cancer Center"],
    "ophthalmologist": ["Eye Center", "Eye Clinic", "Vision Center"],
    "orthopedist": ["Orthopedic Center", "Joint & Spine Center", "Sports Medicine Center"],
    "otolaryngology": ["ENT Center", "Ear, Nose & Throat Clinic"],
    "pediatric-surgery": ["Children's Surgery Center"],
    "plastic-surgery": ["Plastic Surgery Center", "Plastic & Reconstructive Center"],
    "traditional-chinese-medicine": ["TCM Clinic", "TCM Wellness Center", "Acupuncture & TCM Center"],
    "rehabilitation": ["Rehabilitation Center", "Recovery & Rehab Center"],
    "urology": ["Urology Center", "Men's Health & Urology Center"],
    "vascular-surgery": ["Vascular Center", "Vein & Vascular Clinic"],
}
PREFIXES = ["Jade", "Lotus", "Harmony", "Evergreen", "Sunrise", "Riverside", "Lakeside", "Bayview", "Summit", "Crane", "Peony",
            "Bamboo", "Pine", "Orchid", "Pearl", "Golden Bridge", "Silver Lake", "Camellia", "Magnolia", "Cypress", "Ginkgo",
            "Azure", "Willow", "Maple", "Hill View", "Harbor", "Cloud Peak", "Plum Blossom", "Kangning", "Ruikang", "Anhe",
            "Huixin", "Mingde", "Yikang", "Tianhe Park", "Old Town", "New Century", "Unity", "Longevity", "Morning Star"]

SURNAMES = ("Wang Li Zhang Liu Chen Yang Huang Zhao Wu Zhou Xu Sun Ma Zhu Hu Guo He Lin Luo Gao Zheng Liang Xie Song Tang Han "
            "Feng Deng Cao Peng Zeng Xiao Tian Dong Pan Yuan Cai Jiang Yu Du Ye Cheng Wei Su Lu Ding Ren Shen Yao Fang Qin Jin").split()
MALE = ("Wei Jun Hao Lei Yong Jian Tao Ming Bin Qiang Peng Hui Gang Feng Kai Jianguo Zhiqiang Haoran Yifan Zhiwei Xiaodong "
        "Guoqiang Wenjie Jiahao Chenggang Zhenyu Hongwei Junjie Liang Rui Bo Yu Xin Zhe Dawei Shaohua Yuming Kun Zhonghua Wenbo Tianyu").split()
FEMALE = ("Fang Min Jing Yan Xia Hong Ying Lan Mei Na Juan Qian Xue Ting Lin Yue Xiaoyan Jie Wenjing Yuqing Shuang Lingling Xinyi "
          "Siyu Ruoxi Meiling Yating Hui Li Xiaomei Jiayi Yiwen Shan Lu Qing Wenwen Yunfei Lixia Huiying").split()
# Field names as nouns, for "Residency in ..." and "Specialist certification in ..." (spec["noun"] is adjective-like).
FIELD = {"bariatric": "bariatric surgery", "dentistry": "dentistry", "fertility-clinic": "reproductive medicine", "hair-transplant": "dermatologic surgery",
         "health-checkups": "preventive medicine", "maxillofacial": "oral and maxillofacial surgery", "aesthetics": "aesthetic medicine",
         "ophthalmologist": "ophthalmology", "orthopedist": "orthopedics", "otolaryngology": "otolaryngology (ENT)",
         "traditional-chinese-medicine": "traditional Chinese medicine", "vascular-surgery": "vascular surgery", "rehabilitation": "rehabilitation medicine"}
SOCIETY = {"health-checkups": "preventive medicine", "ophthalmologist": "ophthalmology", "hair-transplant": "hair restoration"}

FEMALE_SHARE = {"gynecology": .8, "fertility-clinic": .6, "dermatology": .6, "aesthetics": .7, "dentistry": .5, "health-checkups": .5,
                "ophthalmologist": .45, "traditional-chinese-medicine": .4, "rehabilitation": .45, "pediatric-surgery": .35, "plastic-surgery": .4,
                "otolaryngology": .35, "nuclear-medicine": .35, "oncology": .35, "cardiology": .3}

EXTRA_LANG = {"shenzhen": ["Cantonese"], "guangzhou": ["Cantonese", "Arabic"], "zhuhai": ["Cantonese", "Portuguese"], "harbin": ["Russian"],
              "urumqi": ["Russian", "Kazakh", "Uyghur"], "dalian": ["Japanese", "Korean", "Russian"], "qingdao": ["Korean", "Japanese"],
              "shenyang": ["Korean", "Russian"], "nanning": ["Vietnamese", "Cantonese"], "kunming": ["Thai", "Lao"], "xiamen": ["Hokkien"],
              "fuzhou": ["Fuzhounese", "Hokkien"], "sanya": ["Russian"], "haikou": ["Hainanese"], "boao": ["Russian"],
              "shanghai": ["Japanese", "French", "German"], "beijing": ["French", "German", "Spanish"], "chengdu": ["French"]}
ABROAD = ["Germany", "the United States", "Japan", "the United Kingdom", "France", "South Korea", "Singapore", "Australia", "Canada", "Switzerland", "Sweden"]
SERVICES = ["Airport pickup", "Medical interpreter", "Hotel booking", "Online follow-up", "Wheelchair access", "Free parking", "WhatsApp & WeChat support",
            "Card payments accepted", "Pharmacy on site", "Lab on site", "Recovery suites", "Visa invitation letter", "Private rooms", "Halal meals on request"]
RATE = {"dentistry": 450, "health-checkups": 1200, "ophthalmologist": 600, "traditional-chinese-medicine": 900, "aesthetics": 500, "dermatology": 700,
        "hair-transplant": 180, "rehabilitation": 300, "nuclear-medicine": 900, "neurosurgery": 120, "pediatric-surgery": 200, "vascular-surgery": 200,
        "oncology": 250, "cardiology": 300, "orthopedist": 260}

def slugify(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower().replace("'", "")).strip("-")

def fmt_count(n):
    n = int(round(n, -2)) if n > 1000 else int(round(n, -1))
    return f"{n:,}+"

doctors, used_names, used_clinics = [], set(), set()
idx = 0
for spec in SPECS:
    places = PLACES[spec["slug"]].split()
    assert len(places) == spec["count"] == len(set(places)), spec["slug"]
    for city_slug in places:
        idx += 1
        city = CITY[city_slug]
        female = R.random() < FEMALE_SHARE.get(spec["slug"], .25)
        while True:
            first, last = R.choice(FEMALE if female else MALE), R.choice(SURNAMES)
            if (first, last) not in used_names:
                used_names.add((first, last)); break
        age = R.randint(36, 63)
        years = max(8, age - 27 - R.randint(0, 3))
        title = "Chief Physician" if age >= 52 else ("Associate Chief Physician" if age >= 43 else "Attending Physician")
        while True:
            clinic = f"{R.choice(PREFIXES)} {R.choice(CLINIC_SUFFIX[spec['slug']])}"
            cslug = f"{city_slug}-{slugify(clinic)}"
            if cslug not in used_clinics:
                used_clinics.add(cslug); break
        district = R.choice(city["districts"])
        langs = ["Mandarin", "English"] + R.sample(EXTRA_LANG.get(city_slug, []), k=min(len(EXTRA_LANG.get(city_slug, [])), R.choice([0, 1, 1, 2])))
        abroad = R.choice(ABROAD) if R.random() < .55 else None
        procs = spec["procedures"]
        focus = [p["slug"] for p in R.sample(procs, k=min(3, len(procs)))]
        focus_names = [p["name"] for p in procs if p["slug"] in focus]
        first_cost = 0 if R.random() < .3 else R.choice([15, 20, 25, 30, 35, 40, 50, 60])
        rating = round(R.choice([4.6, 4.7, 4.8, 4.8, 4.9, 4.9, 4.9, 5.0, 5.0]), 1)
        he, his = ("She", "her") if female else ("He", "his")
        bio = [
            f"Dr. {first} {last} is a {spec['doctor']} with {years} years of experience, practicing at {clinic} in {district}, {city['name']}. "
            f"{he} focuses on {', '.join(n.lower() for n in focus_names[:-1])}{' and ' if len(focus_names) > 1 else ''}{focus_names[-1].lower()}.",
            (f"After completing {his} medical degree and residency at a Grade 3A teaching hospital, {he.lower()} completed a fellowship in {abroad}. " if abroad else
             f"{he} trained and worked for over a decade at a Grade 3A teaching hospital before joining {clinic}. ")
            + f"{he} sees international patients every week and works with an interpreter and patient coordinator so every visit is clear and unhurried.",
        ]
        education = ["Doctor of Medicine (MD), eight-year program", f"Residency in {FIELD.get(spec['slug'], spec['noun'])}, Grade 3A teaching hospital"]
        if abroad:
            education.append(f"Clinical fellowship, {abroad}")
        if R.random() < .45:
            education.append("PhD in clinical medicine")
        certs = [f"Specialist certification in {FIELD.get(spec['slug'], spec['noun'])}", f"Member of the national {SOCIETY.get(spec['slug'], spec['noun'])} society", "Licensed physician (demo record)"]
        if R.random() < .4:
            certs.append("International patient care training")
        doctors.append({
            "id": f"d{idx:03d}", "slug": cslug, "spec": spec["slug"], "city": city_slug, "first": first, "last": last,
            "name": f"Dr. {first} {last}", "gender": "f" if female else "m", "age": age, "title": title,
            "photo": f"/demo/doctors/d{idx:03d}.jpg", "clinic": clinic, "district": district,
            "address": ", ".join([district if district in ("Suzhou Industrial Park", "Zhengdong New Area", "Boao Town", "Lecheng", "Jiaji") else f"{district} District", city["name"]] + ([] if city["province"] == city["name"] else [city["province"]])),
            "rating": rating, "years": years, "performed": fmt_count(years * RATE.get(spec["slug"], 220) * R.uniform(.6, 1.3)),
            "languages": langs, "firstCost": first_cost, "online": R.random() < .93, "onlineCost": R.choice([20, 25, 30, 35, 40, 45, 50, 60, 70, 80]),
            "hours": R.choice(["Mon - Sat, 8:00 am - 5:30 pm", "Mon - Fri, 8:30 am - 6:00 pm", "Mon - Sun, 9:00 am - 6:00 pm", "Mon - Sat, 8:00 am - 8:00 pm"]),
            "services": sorted(R.sample(SERVICES, k=R.randint(5, 8)), key=SERVICES.index), "focus": focus, "bio": bio,
            "education": education, "certs": certs, "abroad": abroad, "verified": R.randint(2019, 2025),
            "photos": [f"/demo/clinics/{spec['slug']}-{R.randint(1, 2)}.jpg", f"/demo/clinics/lobby-{R.randint(1, 6)}.jpg", f"/demo/clinics/room-{R.randint(1, 6)}.jpg"],
        })

# ---------------------------------------------------------------- reviewers
POOLS = {
    "us": ("USA", "James John Robert Michael David William Richard Thomas Mark Steven Kevin Brian Gary Larry Dennis Frank Greg Doug Ray Tony",
           "Mary Linda Patricia Susan Karen Nancy Lisa Betty Sandra Donna Carol Michelle Laura Sharon Cynthia Angela Brenda Pamela Debra Kim",
           "Miller Johnson Smith Brown Davis Wilson Moore Taylor Anderson Thomas Jackson White Harris Martin Thompson Garcia Martinez Robinson Clark Lewis Walker Young Allen King Wright Scott Hill Adams Baker Nelson Carter Mitchell Perez Roberts Turner Phillips Campbell Parker Evans Edwards Collins Stewart Morris Murphy Cook Rogers Reed Bailey Cooper",
           "Los Angeles, CA|Seattle, WA|Houston, TX|New York, NY|Chicago, IL|San Francisco, CA|Phoenix, AZ|Denver, CO|Miami, FL|Boston, MA|Atlanta, GA|Portland, OR|San Diego, CA|Dallas, TX|Las Vegas, NV|Honolulu, HI|Sacramento, CA|Austin, TX"),
    "ca": ("Canada", "Ryan Tyler Jason Scott Mike Derek Neil Colin Trevor Adam", "Jennifer Heather Stephanie Megan Nicole Rachel Amanda Erin Tara Lindsay",
           "Tremblay Gagnon Roy Wilson MacDonald Campbell Stewart Leblanc Fraser Morrison Henderson Ross", "Vancouver, BC|Toronto, ON|Calgary, AB|Montreal, QC|Edmonton, AB|Ottawa, ON"),
    "uk": ("UK", "Oliver Harry George Jack Charlie Daniel Paul Simon Graham Ian Martin Stuart", "Emma Sophie Charlotte Lucy Hannah Claire Gemma Joanne Helen Fiona Rebecca Sarah",
           "Smith Jones Williams Taylor Davies Evans Thomas Roberts Walker Wright Hughes Green Hall Wood Edwards Clarke Hill Turner", "London|Manchester|Birmingham|Leeds|Edinburgh|Bristol|Glasgow|Liverpool"),
    "au": ("Australia", "Jack Lachlan Mitchell Brett Shane Craig Luke Nathan Wayne Dean", "Chloe Olivia Kylie Leanne Belinda Tracey Natalie Kirsty Jodie Melissa",
           "Smith Kelly Murphy Ryan O'Brien Walsh Johnson Mitchell Harrison Bennett", "Sydney|Melbourne|Perth|Brisbane|Adelaide|Gold Coast"),
    "nz": ("New Zealand", "Liam Hamish Blake Logan", "Ella Aroha Kate Sophie", "Ngata Wilson Thompson Patel Walker", "Auckland|Wellington|Christchurch"),
    "de": ("Germany", "Lukas Stefan Thomas Michael Andreas Jürgen Klaus Markus", "Anna Julia Sabine Petra Claudia Katrin Monika Ute",
           "Müller Schmidt Schneider Fischer Weber Meyer Wagner Becker Hoffmann Koch", "Berlin|Munich|Hamburg|Frankfurt|Cologne"),
    "fr": ("France", "Pierre Nicolas Julien Laurent Olivier Philippe", "Marie Camille Isabelle Nathalie Sophie Céline", "Martin Bernard Dubois Laurent Moreau Lefebvre Girard Roux", "Paris|Lyon|Marseille|Bordeaux"),
    "nl": ("Netherlands", "Daan Bram Jeroen Pieter", "Sanne Anouk Lotte Eva", "de Jong|Jansen|de Vries|Bakker|Visser|Smit", "Amsterdam|Rotterdam|Utrecht"),
    "ru": ("Russia", "Alexei Dmitry Sergei Andrei Ivan Mikhail Nikolai Pavel Oleg Igor Vladimir Yuri", "Olga Natalia Elena Irina Svetlana Tatiana Anna Marina Yulia Ekaterina Galina Lyudmila",
           "Ivanov Petrov Smirnov Kuznetsov Popov Sokolov Lebedev Kozlov Novikov Morozov Volkov Pavlov", "Moscow|Vladivostok|Novosibirsk|Khabarovsk|Irkutsk|Yekaterinburg|Blagoveshchensk|Saint Petersburg"),
    "kz": ("Kazakhstan", "Nurlan Yerlan Daniyar Askar Timur Arman", "Aigerim Dana Madina Saule Gulnara Aliya", "Nurlanov Abenov Seitkali Zhakupov Bekov Akhmetov", "Almaty|Astana|Shymkent|Karaganda"),
    "uz": ("Uzbekistan", "Rustam Jasur Bekzod Sardor", "Dilnoza Malika Nigora Kamola", "Karimov Rakhimov Yusupov Tursunov", "Tashkent|Samarkand"),
    "kg": ("Kyrgyzstan", "Azamat Bakyt Emil", "Aizada Begimai Nurzhan", "Osmonov Abdyldaev Toktogulov", "Bishkek|Osh"),
    "mn": ("Mongolia", "Bat-Erdene Ganbold Temuujin Bold", "Oyunchimeg Sarangerel Enkhjargal Naraa", "Batbayar Dorj Ganbaatar Tsogt", "Ulaanbaatar"),
    "kr": ("South Korea", "Min-jun Ji-hoon Seung-woo Hyun-woo Dong-hyun Jae-won", "Seo-yeon Ji-woo Min-seo Ha-eun Soo-jin Eun-ji", "Kim Lee Park Choi Jung Kang Cho Yoon", "Seoul|Busan|Incheon|Daegu"),
    "jp": ("Japan", "Hiroshi Takashi Kenji Yuki Daisuke Satoshi", "Yuko Akiko Naomi Keiko Mai Haruka", "Sato Suzuki Takahashi Tanaka Watanabe Ito Nakamura Kobayashi", "Tokyo|Osaka|Fukuoka|Nagoya|Sapporo"),
    "sg": ("Singapore", "Kelvin|Darren|Marcus|Wei Jie|Jonathan|Benjamin", "Grace|Michelle|Rachel|Jasmine|Cheryl|Pei Shan", "Tan Lim Lee Ng Wong Goh Chua Teo", "Singapore"),
    "my": ("Malaysia", "Ahmad Hafiz Kevin Jason Ravi Faizal", "Nur Aisyah|Siti|Mei Ling|Priya|Farah|Joanne", "Abdullah Lim Tan Wong Ismail Kumar Chong Rahman", "Kuala Lumpur|Penang|Johor Bahru|Kota Kinabalu"),
    "id": ("Indonesia", "Budi Agus Hendra Rizky Andi", "Dewi Sari Putri Rina Indah", "Santoso Wijaya Pratama Halim Gunawan Susanto", "Jakarta|Surabaya|Medan|Bandung"),
    "th": ("Thailand", "Somchai Anan Niran Krit", "Malee Siriporn Ploy Nok", "Srisuk Chaiyaporn Wongsawat Rattanakul", "Bangkok|Chiang Mai|Phuket"),
    "vn": ("Vietnam", "Minh Tuan Hung Duc Long", "Lan Huong Mai Thu Linh", "Nguyen Tran Le Pham Hoang Vu", "Hanoi|Ho Chi Minh City|Hai Phong|Da Nang"),
    "ph": ("Philippines", "Jose Mark Paolo Carlo Miguel", "Maria Kristine Joy Anne Patricia", "Santos Reyes Cruz Bautista Garcia Mendoza", "Manila|Cebu|Davao"),
    "la": ("Laos", "Somphone Khamla Bounmy", "Noy Vanh Keo", "Phommachanh Sisavath Vongsa", "Vientiane|Luang Prabang"),
    "mm": ("Myanmar", "Aung Kyaw Min Zaw", "Thandar Su Hnin May", "Win Htun Oo Naing", "Yangon|Mandalay"),
    "kh": ("Cambodia", "Sokha Vuthy Dara", "Sreymom Chenda Bopha", "Chan Sok Kim Heng", "Phnom Penh|Siem Reap"),
    "np": ("Nepal", "Bikash Suman Rajesh", "Sita Anjali Pooja", "Shrestha Gurung Thapa Rai", "Kathmandu|Pokhara"),
    "bd": ("Bangladesh", "Rahim Tanvir Arif", "Nusrat Farzana Sabina", "Hossain Rahman Ahmed Chowdhury", "Dhaka|Chittagong"),
    "ae": ("UAE", "Ahmed Khalid Omar Saeed Rashid", "Fatima Mariam Noura Aisha Hessa", "Al Mansoori|Al Hashimi|Al Suwaidi|Al Mazrouei|Al Ketbi", "Dubai|Abu Dhabi|Sharjah"),
    "sa": ("Saudi Arabia", "Abdullah Faisal Mohammed Turki Nasser", "Noura Reem Sara Lama Hind", "Al Qahtani|Al Otaibi|Al Harbi|Al Ghamdi|Al Shehri", "Riyadh|Jeddah|Dammam"),
    "qa": ("Qatar", "Hamad Jassim Ali", "Maryam Shaikha Moza", "Al Thani|Al Kuwari|Al Marri", "Doha"),
    "om": ("Oman", "Said Hilal Salim", "Zuwaina Amal Huda", "Al Busaidi|Al Balushi|Al Harthy", "Muscat"),
    "ng": ("Nigeria", "Chukwuemeka Tunde Emeka Segun Ibrahim", "Ngozi Funke Amaka Chioma Aisha", "Okafor Adeyemi Okonkwo Balogun Bello Eze", "Lagos|Abuja|Port Harcourt"),
    "ke": ("Kenya", "Brian Kevin Otieno Kamau", "Wanjiru Akinyi Faith Grace", "Mwangi Otieno Kariuki Njoroge Odhiambo", "Nairobi|Mombasa"),
    "za": ("South Africa", "Pieter Sipho Johan Thabo", "Annelie Nomsa Karin Lerato", "van der Merwe|Nkosi|Botha|Dlamini", "Johannesburg|Cape Town|Durban"),
    "br": ("Brazil", "Rafael Lucas Gustavo Felipe", "Ana Juliana Fernanda Beatriz", "Silva Santos Oliveira Souza Costa", "São Paulo|Rio de Janeiro"),
    "mx": ("Mexico", "Alejandro Carlos Jorge Luis", "Gabriela Mariana Lucía Sofía", "Hernández García López Ramírez", "Mexico City|Guadalajara|Monterrey"),
    "cn-us": ("USA", "Kevin Eric Jason Andrew Steven Daniel", "Grace Vivian Jennifer Amy Michelle Helen", "Chen Wong Lin Huang Zhang Lee Liu Wu", "San Francisco, CA|Los Angeles, CA|New York, NY|Seattle, WA|Houston, TX|Vancouver, BC"),
}
ETHNIC = {"us": ["white American", "African American", "Hispanic American", "white American", "white American"], "ca": ["Canadian"], "uk": ["British"], "au": ["Australian"],
          "nz": ["New Zealander"], "de": ["German"], "fr": ["French"], "nl": ["Dutch"], "ru": ["Russian"], "kz": ["Kazakh"], "uz": ["Uzbek"], "kg": ["Kyrgyz"],
          "mn": ["Mongolian"], "kr": ["Korean"], "jp": ["Japanese"], "sg": ["Singaporean Chinese"], "my": ["Malaysian"], "id": ["Indonesian"], "th": ["Thai"],
          "vn": ["Vietnamese"], "ph": ["Filipino"], "la": ["Lao"], "mm": ["Burmese"], "kh": ["Cambodian"], "np": ["Nepali"], "bd": ["Bangladeshi"],
          "ae": ["Emirati"], "sa": ["Saudi"], "qa": ["Qatari"], "om": ["Omani"], "ng": ["Nigerian"], "ke": ["Kenyan"], "za": ["South African"],
          "br": ["Brazilian"], "mx": ["Mexican"], "cn-us": ["Chinese American"]}
GLOBAL = "us us us us cn-us ca ca uk uk uk au au nz de fr nl ae sa qa sg my id ng ke za br mx kr jp".split()
ORIGIN = {
    "shenzhen": "us uk au ca sg my cn-us ae ng".split(), "guangzhou": "ng ke ae sa uk au us fr my".split(), "zhuhai": "us au sg my uk ca".split(),
    "kunming": "la mm th bd np my us".split(), "nanning": "vn vn kh my th sg".split(), "harbin": "ru ru ru mn kr".split(),
    "urumqi": "kz kz uz kg ru mn".split(), "fuzhou": "cn-us cn-us sg my id ph".split(), "sanya": "ru ru kz sg my kr uk".split(),
    "haikou": "ru sg my kz id".split(), "boao": "us sg my ru au ae".split(), "xiamen": "ph sg my id cn-us au".split(),
    "qingdao": "kr kr jp ru us".split(), "dalian": "jp jp kr ru".split(), "shenyang": "kr kr ru jp mn".split(),
}

def pick_reviewer(city_slug):
    region = R.choice(ORIGIN.get(city_slug, GLOBAL) + (GLOBAL[:6] if city_slug in ORIGIN else []))
    country, males, females, lasts, cities = POOLS[region]
    female = R.random() < .55
    pool = females if female else males
    first = R.choice(pool.split("|") if "|" in pool else pool.split())
    last = R.choice(lasts.split("|") if "|" in lasts else lasts.split())
    style = R.random()
    display = f"{first} {last}" if style < .55 else (f"{first} {last.split()[-1][0]}." if style < .9 else first)
    return {"region": region, "country": country, "from": f"{R.choice(cities.split('|'))}{'' if ',' in cities.split('|')[0] or country in ('Singapore',) else ', ' + country}",
            "name": display, "female": female, "age": R.randint(26, 72)}

# ---------------------------------------------------------------- review text
OUTCOME = {
    "dentistry": ["eating everything again", "smiling in photos again", "chewing without pain for the first time in years"],
    "health-checkups": ["finally have a full picture of my health", "following a clear plan from the report", "glad they found something early"],
    "orthopedist": ["walking without a cane", "back on my bike", "sleeping through the night without pain"],
    "ophthalmologist": ["reading without glasses", "driving at night again", "seeing better than I have in twenty years"],
    "cardiology": ["climbing stairs without getting short of breath", "back at work", "feeling stronger every week"],
    "fertility-clinic": ["expecting our first baby", "so grateful for the care we received", "hopeful for the first time in years"],
    "plastic-surgery": ["really happy with the natural result", "more confident than ever", "loving the result now the swelling is gone"],
    "aesthetics": ["happy with how natural it looks", "already planning my next visit"],
    "hair-transplant": ["seeing real growth", "happy with the hairline"], "rehabilitation": ["walking on my own again", "much more independent"],
    "traditional-chinese-medicine": ["sleeping much better", "pain-free most days", "feeling more energetic"],
    "oncology": ["in remission and grateful", "finishing treatment with a clear plan", "confident in the plan we chose"],
}
OPEN = [
    "I came to {city} for {proc} after being told I would wait {wait} at home.",
    "After comparing quotes for months, I chose {doc} for my {proc}.",
    "My {rel} found {doc} online and we flew to {city} together for my {proc}.",
    "I was nervous about traveling to China for {proc}, but it was the best decision I made this year.",
    "{doc} did my {proc} in {month}.",
    "We traveled from {home} to {city} for my {proc}.",
    "I had my {proc} with {doc} and I am very happy with the result.",
    "Honestly, I could not afford {proc} at home, so I started looking abroad.",
    "This was my second trip to {city} for treatment, and once again everything went smoothly.",
    "I booked a video consultation with {doc} first, and two weeks later I was in {city} for my {proc}.",
    "My {proc} was planned and done within one week of landing in {city}.",
    "I want to share my experience with {doc} for anyone considering {proc} in China.",
]
DOC = [
    "{short} explained every step with drawings and answered all my questions.",
    "{He} reviewed my scans before I booked my flights and gave me a clear, honest plan.",
    "The whole team was professional and kind, and {short} checked on me every day.",
    "{short} is calm, precise and honest about what is and isn't necessary.",
    "{He} messaged me after I got home to check on my recovery.",
    "{short} speaks good English and never rushed our appointments.",
    "I felt listened to, which has not always been my experience with doctors.",
    "{He} recommended a simpler option than I expected, which saved me money.",
    "Everything {short} told me before the procedure turned out to be accurate.",
    "You can tell {short} has done this thousands of times.",
]
LOGI = [
    "Someone met us at the airport, and the interpreter came to every appointment.",
    "From my first message to the procedure took {days} days.",
    "The clinic was spotless and the equipment looked newer than at my hospital at home.",
    "My coordinator handled the hotel, transfers and even a local SIM card.",
    "There was no waiting at all: tests in the morning, results the same afternoon.",
    "The interpreter stayed with me the whole time, so language was never a problem.",
    "All my reports were given to me in English to take home.",
    "The hotel they recommended was a short walk from the clinic.",
    "Paying was easy with my card, and the bill matched the quote exactly.",
    "They arranged a wheelchair at the airport and a driver for every appointment.",
]
COST = [
    "The total was about a {frac} of what I was quoted in {country}.",
    "Even with flights and hotel I saved more than {pct}%.",
    "I paid around USD {cn:,} for what would have cost about USD {us:,} at home.",
    "The price was clear from the start, with no surprises.",
    "Compared with my quote at home, the savings paid for the whole trip and more.",
]
CLOSE = ["Highly recommend.", "I would come back without hesitation.", "Thank you {short} and team!", "If you are unsure, send them your records and ask questions.",
         "Five stars from me.", "I have already recommended them to two friends.", "Worth every minute of the flight.", "I can't thank them enough."]
DOWN = ["The only downside was the traffic.", "The hotel breakfast was not great, but the medical care was excellent.", "Paperwork on the first day took a little long.",
        "Some of the signs in the building were only in Chinese, but staff always helped.", "Recovery took a bit longer than I hoped, but the team kept in touch."]
REL = ["wife", "husband", "daughter", "son", "sister", "brother", "friend", "partner"]
MONTHS = "January February March April May June July August September October November December".split()

def lower_name(name):
    # Lowercase ordinary words but keep acronyms and brand-style words (PET-CT, SMILE, HoLEP, IVF).
    return " ".join(w if any(c.isupper() for c in w[1:]) else w.lower() for w in name.split())

def review_text(doc, spec, proc, who, rating):
    city = CITY[doc["city"]]["name"] if doc else "China"
    short = f"Dr. {doc['last']}" if doc else "the team"
    he = ("She" if doc["gender"] == "f" else "He") if doc else "They"
    ctx = dict(city=city, proc=lower_name(proc["name"]) if proc else "treatment", doc=doc["name"] if doc else "the team", short=short, He=he,
               wait=R.choice(["six months", "nine months", "over a year", "eighteen months", "two years"]), rel=R.choice(REL),
               month=R.choice(MONTHS), home=who["from"].split(",")[0], days=R.randint(5, 21), country=who["country"].replace("UK", "the UK").replace("USA", "the US"),
               frac=R.choice(["third", "quarter", "fifth", "third"]), pct=R.choice([50, 60, 65, 70, 75]),
               cn=proc["cn"] if proc else 0, us=proc["us"] if proc else 0)
    parts = [R.choice(OPEN)]
    if doc and R.random() < .9:
        line = R.choice(DOC)
        # Name the doctor if the opening sentence did not, so "He"/"She" always has a referent.
        parts.append(line.replace("{He}", "{short}", 1) if "{doc}" not in parts[0] else line)
    if R.random() < .75: parts.append(R.choice(LOGI))
    if proc and R.random() < .6: parts.append(R.choice(COST))
    if spec and spec["slug"] in OUTCOME and R.random() < .7:
        parts.append(f"{R.choice(['A few weeks later', 'Three months on', 'Today', 'Now'])} I'm {R.choice(OUTCOME[spec['slug']])}." )
    if rating < 5: parts.append(R.choice(DOWN))
    parts.append(R.choice(CLOSE))
    txt = " ".join(p.format(**ctx) for p in parts)
    if not doc:
        txt = txt.replace("the team did my", "The team did my")
    if spec and spec["slug"] == "pediatric-surgery":
        # Pediatric reviews are written by a parent; derive the child deterministically so the RNG sequence is unchanged.
        p = ctx["proc"]
        child = "son" if "hypospadias" in p or sum(map(ord, txt)) % 2 else "daughter"
        txt = (txt.replace(f"My {p}", f"My {child}'s {p}").replace(f"my {p}", f"my {child}'s {p}")
                  .replace(f" for {p}", f" for my {child}'s {p}").replace(f"considering my {child}'s {p}", f"considering {p}")
                  .replace("I came to", "We came to").replace("told I would wait", "told we would wait").replace("I had my", "We had my")
                  .replace("checked on me", "checked on us").replace("stayed with me", "stayed with us").replace("my recovery", f"my {child}'s recovery").replace("reviewed my scans", f"reviewed my {child}'s scans"))
    if spec and spec["slug"] == "gynecology" and not who["female"]:
        # A male reviewer of a gynecology procedure writes about his wife's care.
        p = ctx["proc"]
        txt = (txt.replace(f"My {p}", f"My wife's {p}").replace(f"my {p}", f"my wife's {p}")
                  .replace(f" for {p}", f" for my wife's {p}").replace(f"considering my wife's {p}", f"considering {p}")
                  .replace("I came to", "We came to").replace("told I would wait", "told she would wait").replace("I had my", "We had my")
                  .replace("decision I made", "decision we made").replace("checked on me", "checked on us").replace("stayed with me", "stayed with us")
                  .replace("my recovery", "her recovery").replace("reviewed my scans", "reviewed her scans"))
        if txt.startswith("My wife found"):
            txt = txt.replace("for my wife's", "for her", 1)
    if spec and spec["slug"] == "fertility-clinic" and not who["female"]:
        # Fertility treatment is a couple's journey: a male reviewer writes "our".
        p = ctx["proc"]
        txt = (txt.replace(f"My {p}", f"Our {p}").replace(f"my {p}", f"our {p}")
                  .replace(f" for {p}", f" for our {p}").replace(f"considering our {p}", f"considering {p}")
                  .replace("I came to", "We came to").replace("told I would wait", "told we would wait").replace("I had our", "We had our")
                  .replace("decision I made", "decision we made").replace("I could not afford", "we could not afford").replace("reviewed my scans", "reviewed our scans"))
    return txt[0].upper() + txt[1:]

MALE_ONLY = {"holep", "robotic-prostatectomy", "vasectomy", "hypospadias-repair"}
FEMALE_ONLY = {"breast-augmentation", "womens-checkup"}

def fit_proc(proc, spec, doc, who):
    """Swap a procedure that cannot apply to the reviewer's sex for the first one that can (no RNG use).
    Gynecology and fertility keep their procedure: a male reviewer writes as the partner instead."""
    if spec["slug"] in ("gynecology", "fertility-clinic", "pediatric-surgery"):
        return proc
    bad = MALE_ONLY if who["female"] else FEMALE_ONLY
    if proc["slug"] not in bad:
        return proc
    ok = [p for p in spec["procedures"] if p["slug"] in doc["focus"] and p["slug"] not in bad] or [p for p in spec["procedures"] if p["slug"] not in bad]
    return ok[0]

def rand_date():
    y = R.choices([2023, 2024, 2025, 2026], weights=[1, 2, 3, 4])[0]
    m = R.randint(1, 11 if y == 2026 else 12)
    return f"{y}-{m:02d}-{R.randint(1, 28):02d}"

reviews = []
counts = [R.choices(range(14), weights=[14, 16, 15, 13, 11, 9, 7, 5, 4, 3, 2, 1, 1, 1])[0] for _ in doctors]
# Nudge the total to 690 doctor reviews (plus 11 general ones), keeping each doctor between 0 and 13.
while sum(counts) != 690:
    i = R.randrange(len(counts))
    if sum(counts) > 690 and counts[i] > 0: counts[i] -= 1
    elif sum(counts) < 690 and counts[i] < 13: counts[i] += 1
spec_by = {s["slug"]: s for s in SPECS}
for doc, n in zip(doctors, counts):
    doc["reviews"] = n
    spec = spec_by[doc["spec"]]
    for _ in range(n):
        proc = R.choice([p for p in spec["procedures"] if p["slug"] in doc["focus"]] or spec["procedures"])
        who = pick_reviewer(doc["city"])
        proc = fit_proc(proc, spec, doc, who)
        rating = 5 if R.random() < .86 else 4
        reviews.append({"doctor": doc["id"], "spec": doc["spec"], "city": doc["city"], "proc": proc["slug"], **who, "rating": rating,
                        "date": rand_date(), "text": review_text(doc, spec, proc, who, rating)})
for _ in range(11):  # general reviews about the service
    city = R.choice(CITIES)["slug"]
    who = pick_reviewer(city)
    reviews.append({"doctor": None, "spec": None, "city": city, "proc": None, **who, "rating": 5, "date": rand_date(),
                    "text": review_text(None, None, None, who, 5)})
reviews.sort(key=lambda r: r["date"], reverse=True)
for i, r in enumerate(reviews, 1):
    r["id"] = f"r{i:04d}"
    r["avatar"] = f"/demo/avatars/{r['id']}.jpg" if R.random() < .36 else None
for d in doctors:
    rs = [r["rating"] for r in reviews if r["doctor"] == d["id"]]
    if rs:
        d["rating"] = round(sum(rs) / len(rs), 1)

# ---------------------------------------------------------------- image jobs
SPEC_SCENE = {
    "health-checkups": "modern health checkup center examination room with ultrasound machine and exam bed",
    "bariatric": "modern minimally invasive operating room with laparoscopic tower",
    "cardiology": "cardiac catheterization lab with large monitors and c-arm",
    "dentistry": "modern dental treatment room with white dental chair, overhead lamp and monitor",
    "dermatology": "dermatology treatment room with laser device and treatment bed",
    "fertility-clinic": "IVF laboratory with microscope and incubators",
    "general-surgery": "bright modern operating room with surgical lights",
    "gynecology": "gynecology consultation room with ultrasound and soft colors",
    "hair-transplant": "hair restoration procedure room with treatment chair and magnifying lamp",
    "maxillofacial": "oral surgery room with dental CT scanner",
    "aesthetics": "luxury aesthetic clinic treatment room with soft lighting",
    "neurosurgery": "neurosurgery operating room with surgical microscope and navigation screen",
    "nuclear-medicine": "PET-CT scanner room, clean and white",
    "oncology": "radiotherapy linear accelerator treatment room",
    "ophthalmologist": "eye examination room with slit lamp and phoropter",
    "orthopedist": "orthopedic consultation room with x-ray light board and knee model",
    "otolaryngology": "ENT examination room with endoscope tower and exam chair",
    "pediatric-surgery": "colorful children's hospital ward with toys",
    "plastic-surgery": "plastic surgery consultation room with mirror and sofa",
    "traditional-chinese-medicine": "traditional Chinese medicine clinic with wooden herbal drawers cabinet and acupuncture bed",
    "rehabilitation": "rehabilitation gym with parallel bars and exercise equipment",
    "urology": "urology procedure room with cystoscopy tower",
    "vascular-surgery": "hybrid operating room with angiography c-arm",
}
SPEC_HERO = {
    "health-checkups": "doctor performing an ultrasound scan on a patient", "bariatric": "surgeon in scrubs consulting a patient with a tablet",
    "cardiology": "cardiologist holding a heart model explaining to a patient", "dentistry": "dentist examining a smiling patient's teeth in a dental chair",
    "dermatology": "dermatologist examining a patient's skin with a dermatoscope", "fertility-clinic": "embryologist looking into a microscope in an IVF laboratory",
    "general-surgery": "surgeon in green scrubs, surgical cap and mask explaining a laparoscopic procedure on a tablet to a fully clothed patient in a consultation room", "gynecology": "female doctor talking with a female patient in a bright clinic",
    "hair-transplant": "doctor examining a man's hairline with a magnifying device", "maxillofacial": "surgeon reviewing a 3D jaw scan on a monitor",
    "aesthetics": "aesthetic doctor consulting a woman, soft lighting", "neurosurgery": "neurosurgeon and colleague in white coats, seen from the side, discussing brain MRI images on a large monitor, medium shot",
    "nuclear-medicine": "radiographer preparing a patient for a PET-CT scan", "oncology": "oncologist reviewing CT scans with a colleague",
    "ophthalmologist": "ophthalmologist examining a patient's eye with a slit lamp", "orthopedist": "orthopedic surgeon examining a patient's knee",
    "otolaryngology": "ENT doctor examining a patient's ear with an otoscope", "pediatric-surgery": "pediatric doctor smiling with a child and parent",
    "plastic-surgery": "plastic surgeon discussing options with a patient using a tablet", "traditional-chinese-medicine": "TCM doctor taking a patient's pulse at the wrist",
    "rehabilitation": "physiotherapist helping a patient walk between parallel bars", "urology": "urologist explaining a kidney model to a patient",
    "vascular-surgery": "vascular surgeon reviewing an angiogram on a monitor",
}
EVENT = {
    "expo": "large international trade expo hall with crowds and booths", "marathon": "city marathon runners on a wide avenue with skyscrapers",
    "flower-fair": "Chinese new year flower market with red lanterns and potted orchids", "light-show": "skyscraper light show reflected on a bay at night",
    "dragon-boat": "dragon boat race on a river with rowers and drums", "airshow": "aerobatic jets with smoke trails at an airshow",
    "music-festival": "outdoor music festival crowd at sunset near the sea", "lanterns": "Chinese lantern festival with glowing lanterns over an old street at night",
    "torch-festival": "torch festival bonfire with dancers at night in Yunnan", "seagulls": "flocks of seagulls over a lake in a city park",
    "folk-festival": "ethnic minority folk festival with colorful costumes and singing", "ice-festival": "illuminated ice castles at a winter ice festival at night",
    "snow-sculpture": "giant white snow sculptures in a park", "concert": "symphony orchestra performing in a modern concert hall",
    "beer-festival": "outdoor beer festival with tents and people raising glasses", "night-market": "busy night market food stalls with lights",
    "ski": "ski slope with skiers and snowy mountains", "horse-festival": "horse racing on green grassland with mountains",
    "fireworks": "fireworks over a river and city skyline", "regatta": "sailing regatta with white sails on blue sea",
    "temple-fair": "Chinese temple fair with red lanterns, food stalls and crowds", "conference": "international forum conference hall with stage",
    "surf": "surfers on waves at a tropical beach", "mid-autumn": "mid-autumn festival full moon with lanterns and mooncakes on a table",
    "blossom": "cherry and plum blossom trees in a park in spring", "film-festival": "film festival red carpet with lights at night",
    "art-fair": "contemporary art and design exhibition in a converted factory", "food-festival": "street food festival with steaming dishes",
    "opera": "Chinese opera performer in costume on stage", "tea": "tea pickers in green terraced tea plantation",
    "tidal-bore": "large tidal bore wave on a wide river with spectators", "tennis": "professional tennis match in an outdoor stadium",
    "fountain": "musical fountain show in front of an ancient pagoda at night", "cruise": "river cruise boat passing a lit city skyline at night",
    "autumn-leaves": "red maple autumn leaves on a mountain path", "martial-arts": "kung fu martial arts performance in a temple courtyard",
}
jobs = []
NEG_PEOPLE = "text on clothing, embroidery, badge, name tag, logo"
for d in doctors:
    attire = R.choice(["white doctor coat over a light blue shirt", "white doctor coat over a shirt and tie", "white doctor coat", "white doctor coat over a pale shirt"]
                      if d["spec"] not in ("general-surgery", "neurosurgery", "orthopedist", "cardiology", "vascular-surgery", "bariatric", "plastic-surgery") or R.random() < .55
                      else ["navy blue surgical scrubs", "teal surgical scrubs", "light blue surgical scrubs"])
    if d["gender"] == "f" and "tie" in attire:
        attire = "white doctor coat over a blouse"
    hair = (R.choice(["short black hair", "short black hair with grey at the temples", "neatly combed black hair", "short hair, slightly receding"]) if d["gender"] == "m"
            else R.choice(["black hair tied back", "shoulder-length black hair", "short bob haircut", "long black hair in a low ponytail"]))
    if d["age"] > 55:
        hair = hair.replace("black", "grey and black")
    glasses = ", wearing thin-framed glasses" if R.random() < .35 else ""
    bg = R.choice(["plain light grey studio background", "plain white background", "softly blurred modern hospital corridor background", "plain pale blue-grey background"])
    jobs.append({"out": f"public{d['photo']}", "w": 512, "h": 512, "neg": NEG_PEOPLE,
                 "prompt": f"professional corporate headshot photo of a {d['age']} year old Chinese {'female' if d['gender'] == 'f' else 'male'} {spec_by[d['spec']]['doctor']}, "
                           f"{hair}{glasses}, wearing a {attire}, {R.choice(['friendly confident smile', 'warm natural smile', 'gentle smile', 'calm professional expression'])}, "
                           f"{bg}, soft even lighting, sharp focus, 85mm, high detail skin, photorealistic"})
SETTINGS = ["at home in a living room", "in a park", "at a cafe", "on a beach", "in a hotel room", "on a city street", "in a garden", "at a lakeside promenade"]
CLOTHES = ["casual t-shirt", "polo shirt", "sweater", "linen shirt", "denim jacket", "blouse", "hoodie", "button-up shirt"]
for r in reviews:
    if not r["avatar"]:
        continue
    eth = R.choice(ETHNIC[r["region"]])
    attire = R.choice(CLOTHES)
    if r["region"] in ("ae", "sa", "qa", "om") and not r["female"]:
        attire = R.choice(["white thobe and ghutra headscarf", "white kandura", "polo shirt"])
    if r["region"] in ("ae", "sa", "qa", "om") and r["female"]:
        attire = R.choice(["black abaya and hijab", "elegant hijab and long dress"])
    jobs.append({"out": f"public{r['avatar']}", "w": 512, "h": 512, "neg": NEG_PEOPLE,
                 "prompt": f"candid portrait photo of a {r['age']} year old {eth} {'woman' if r['female'] else 'man'}, wearing a {attire}, smiling, {R.choice(SETTINGS)}, "
                           f"natural daylight, shallow depth of field, photorealistic, smartphone photo"})
NO_PEOPLE = "people, person, face, text, sign, letters, logo, watermark"
for s in SPECS:
    for k in (1, 2):
        jobs.append({"out": f"public/demo/clinics/{s['slug']}-{k}.jpg", "w": 768, "h": 512, "neg": NO_PEOPLE,
                     "prompt": f"interior photo of a {SPEC_SCENE[s['slug']]}, {'wide angle' if k == 1 else 'eye level view'}, clean, bright, modern Chinese private clinic, "
                               "architectural interior photography, natural light, photorealistic"})
    jobs.append({"out": f"public/demo/specialties/{s['slug']}.jpg", "w": 768, "h": 512, "neg": "text, letters, logo, watermark, deformed hands, nudity, bare chest, shirtless, close-up face",
                 "prompt": f"photo of a Chinese {SPEC_HERO[s['slug']]}, modern clinic, bright natural light, professional medical photography, photorealistic"})
LOBBY = ["bright modern hospital reception lobby with wooden counter and plants", "comfortable clinic waiting area with sofas and large windows",
         "modern hospital corridor with soft lighting", "private recovery suite with hospital bed and city view", "clinic reception desk with warm lighting",
         "modern pharmacy counter in a clinic"]
ROOM = ["doctor consultation office with desk and computer", "private patient room with sofa and city view window", "clean medical examination room",
        "modern MRI scanner room", "hospital lounge for international patients", "bright treatment room with exam bed"]
for i, p in enumerate(LOBBY, 1):
    jobs.append({"out": f"public/demo/clinics/lobby-{i}.jpg", "w": 768, "h": 512, "neg": NO_PEOPLE, "prompt": f"interior photo of a {p}, China, architectural interior photography, photorealistic"})
for i, p in enumerate(ROOM, 1):
    jobs.append({"out": f"public/demo/clinics/room-{i}.jpg", "w": 768, "h": 512, "neg": NO_PEOPLE, "prompt": f"interior photo of a {p}, China, architectural interior photography, photorealistic"})
used_events = sorted({e[1] for c in CITIES for e in c["events"]})
for e in used_events:
    jobs.append({"out": f"public/demo/events/{e}.jpg", "w": 768, "h": 512, "neg": "text, letters, logo, watermark, deformed",
                 "prompt": f"photo of a {EVENT[e]}, China, vibrant, professional travel photography, photorealistic"})
for k in range(6):  # raw team photos; tools/demo/compose_hero.py places them on the right of a wide grey canvas
    jobs.append({"out": f"tools/demo/.cache/hero/team-{k}.jpg", "w": 768, "h": 512, "neg": "text, logo, watermark, caucasian, western, " + NEG_PEOPLE,
                 "prompt": "group portrait of four smiling Chinese doctors, East Asian men and women, wearing white coats and light blue scrubs with stethoscopes, "
                           "standing close together, waist up, plain light grey seamless studio background, soft studio light, professional corporate photo, photorealistic"})
for i, j in enumerate(jobs):
    j["seed"] = 5000 + i
# Headshots that first came out as distant hallway shots: re-render as close head-and-shoulders portraits with new seeds.
REDO_DOCS = {"d006", "d026", "d040", "d043", "d048", "d049", "d069", "d074", "d075", "d099", "d107", "d109", "d112", "d113", "d117",
             "d131", "d134", "d146", "d167", "d180", "d185", "d190", "d196"}
for j in jobs:
    if j["out"].rsplit("/", 1)[-1][:-4] in REDO_DOCS and "/doctors/" in j["out"]:
        j["prompt"] = "close-up head and shoulders " + j["prompt"].replace("softly blurred modern hospital corridor background", "softly blurred clinic background, shallow depth of field")
        j["seed"] += 100000

(OUT / "doctors.json").write_text(json.dumps(doctors, ensure_ascii=False, indent=0), encoding="utf-8")
(OUT / "reviews.json").write_text(json.dumps(reviews, ensure_ascii=False, indent=0), encoding="utf-8")
(CACHE / "image_jobs.json").write_text(json.dumps(jobs, indent=0), encoding="utf-8")
print(len(doctors), "doctors,", len(reviews), "reviews,", sum(1 for r in reviews if r["avatar"]), "avatars,", len(jobs), "image jobs")
