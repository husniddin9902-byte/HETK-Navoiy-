(function(){
  'use strict';

  const ROLE_DEFS = {
    unassigned:{label:'Lavozimsiz',level:0,hidden:true,createRoles:[]},
    super_admin: {
      label: 'Bosh administrator', level: 100,
      createRoles: ['regional_director','district_director','republic_tb_engineer','regional_chief_engineer','district_chief_engineer','regional_energy_flow_deputy','regional_capital_construction_deputy','regional_deputy_chief_engineer','regional_special_department_head','regional_secret_mobilization_engineer','regional_hr_head','regional_training_specialist','regional_hr_engineer','regional_press_secretary','regional_tb_chief','regional_tb_operations_engineer','regional_tb_engineer','regional_fire_safety_engineer','tb_engineer','network_maintenance_engineer','document_technician','askue_sales_deputy','energy_flow_control_engineer','askue_group_head','askue_group_engineer','askue_group_operator','askue_group_electrician','pto_engineer','chief_dispatcher','master','dispatcher','tchb_electrician','tchb_driver','driver','tractor_operator','electrician','duty_electrician','accountant','contract_service_engineer','execution_discipline_inspector','warehouse_manager','gardener','cleaner','guard'],
      canCreateUsers: true, canDeactivateUsers: true, canManagePermissions: true, canManageFolders: true
    },
    director: {
      label: 'Direktor (hudud bo‘yicha)', level: 90, hidden:true,
      createRoles: ['district_chief_engineer','tb_engineer','network_maintenance_engineer','askue_chief_engineer','sales_chief','pto_engineer','chief_dispatcher','master','dispatcher','tchb_electrician','driver','tractor_operator','electrician','duty_electrician','accountant','contract_service_engineer','execution_discipline_inspector','warehouse_manager','gardener','cleaner','guard'],
      canCreateUsers: true, canDeactivateUsers: true, canManagePermissions: true, canManageFolders: true
    },
    regional_director: {
      label: 'Hududiy filial direktori', level: 92,
      createRoles: ['district_director','regional_chief_engineer','district_chief_engineer','regional_energy_flow_deputy','regional_capital_construction_deputy','regional_deputy_chief_engineer','regional_special_department_head','regional_secret_mobilization_engineer','regional_hr_head','regional_training_specialist','regional_hr_engineer','regional_press_secretary','regional_tb_chief','regional_tb_operations_engineer','regional_tb_engineer','regional_fire_safety_engineer','tb_engineer','network_maintenance_engineer','document_technician','askue_sales_deputy','energy_flow_control_engineer','askue_group_head','askue_group_engineer','askue_group_operator','askue_group_electrician','pto_engineer','chief_dispatcher','master','dispatcher','tchb_electrician','tchb_driver','driver','tractor_operator','electrician','duty_electrician','accountant','contract_service_engineer','execution_discipline_inspector','warehouse_manager','gardener','cleaner','guard'],
      canCreateUsers: true, canDeactivateUsers: true, canManagePermissions: true, canManageFolders: true
    },
    district_director: {
      label: 'Boshliq (tuman/shahar)', level: 90,
      createRoles: ['district_chief_engineer','tb_engineer','network_maintenance_engineer','document_technician','askue_sales_deputy','energy_flow_control_engineer','askue_group_head','askue_group_engineer','askue_group_operator','askue_group_electrician','pto_engineer','chief_dispatcher','master','dispatcher','tchb_electrician','tchb_driver','driver','tractor_operator','electrician','duty_electrician','accountant','contract_service_engineer','execution_discipline_inspector','warehouse_manager','gardener','cleaner','guard'],
      canCreateUsers: true, canDeactivateUsers: true, canManagePermissions: true, canManageFolders: true
    },
    republic_tb_engineer: {
      label: 'Mehnatni muhofaza qilish, xavfsizlik texnikasi va ekspluatatsiya bo‘yicha muhandis (respublika)', level: 88,
      createRoles: [], canCreateUsers: false, canDeactivateUsers: false, canManagePermissions: false, canManageFolders: false
    },
    chief_engineer: {
      label: 'Bosh muhandis (hudud bo‘yicha)', level: 85, hidden:true,
      createRoles: ['tb_engineer','network_maintenance_engineer','askue_chief_engineer','sales_chief','pto_engineer','chief_dispatcher','master','dispatcher','tchb_electrician','driver','tractor_operator','electrician','duty_electrician','accountant','contract_service_engineer','execution_discipline_inspector','warehouse_manager','gardener','cleaner','guard'],
      canCreateUsers: true, canDeactivateUsers: true, canManagePermissions: true, canManageFolders: true
    },
    regional_chief_engineer: {
      label: 'Hududiy filial texnik masalalar bo‘yicha direktorning birinchi o‘rinbosari — bosh muhandis', level: 87,
      createRoles: ['district_chief_engineer','regional_energy_flow_deputy','regional_capital_construction_deputy','regional_deputy_chief_engineer','regional_special_department_head','regional_secret_mobilization_engineer','regional_hr_head','regional_training_specialist','regional_hr_engineer','regional_press_secretary','regional_tb_chief','regional_tb_operations_engineer','regional_tb_engineer','regional_fire_safety_engineer','tb_engineer','network_maintenance_engineer','document_technician','askue_sales_deputy','energy_flow_control_engineer','askue_group_head','askue_group_engineer','askue_group_operator','askue_group_electrician','pto_engineer','chief_dispatcher','master','dispatcher','tchb_electrician','tchb_driver','driver','tractor_operator','electrician','duty_electrician','accountant','contract_service_engineer','execution_discipline_inspector','warehouse_manager','gardener','cleaner','guard'],
      canCreateUsers: true, canDeactivateUsers: true, canManagePermissions: true, canManageFolders: true
    },
    district_chief_engineer: {
      label: 'Bosh muhandis (tuman/shahar)', level: 85,
      createRoles: ['tb_engineer','network_maintenance_engineer','document_technician','askue_chief_engineer','sales_chief','pto_engineer','chief_dispatcher','master','dispatcher','tchb_electrician','driver','tractor_operator','electrician','duty_electrician','accountant','contract_service_engineer','execution_discipline_inspector','warehouse_manager','gardener','cleaner','guard'],
      canCreateUsers: true, canDeactivateUsers: true, canManagePermissions: true, canManageFolders: true
    },
    regional_energy_flow_deputy: {label:'Hududiy filial elektr energiyasi oqimlari hisobi va elektr energiyasi yo‘qotishlarini kamaytirish masalalari bo‘yicha direktor o‘rinbosari',level:86,createRoles:[],canCreateUsers:false,canDeactivateUsers:false,canManagePermissions:false,canManageFolders:false},
    regional_capital_construction_deputy: {label:'Hududiy filial kapital qurilish bo‘yicha direktor o‘rinbosari',level:84,createRoles:[],canCreateUsers:false,canDeactivateUsers:false,canManagePermissions:false,canManageFolders:false},
    regional_deputy_chief_engineer: {label:'Hududiy filial bosh muhandisining o‘rinbosari',level:83,createRoles:[],canCreateUsers:false,canDeactivateUsers:false,canManagePermissions:false,canManageFolders:false},
    regional_special_department_head: {label:'Hududiy filial maxsus bo‘lim boshlig‘i',level:79,createRoles:[],canCreateUsers:false,canDeactivateUsers:false,canManagePermissions:false,canManageFolders:false},
    regional_secret_mobilization_engineer: {label:'Hududiy filial maxfiy qism va mobilizatsiya tayyorgarligi bo‘yicha yetakchi muhandis',level:74,createRoles:[],canCreateUsers:false,canDeactivateUsers:false,canManagePermissions:false,canManageFolders:false},
    regional_hr_head: {label:'Hududiy filial xodimlar bilan ishlash bo‘limi boshlig‘i',level:73,createRoles:[],canCreateUsers:false,canDeactivateUsers:false,canManagePermissions:false,canManageFolders:false},
    regional_training_specialist: {label:'Hududiy filial xodimlarni tayyorlash bo‘yicha mutaxassisi',level:52,createRoles:[],canCreateUsers:false,canDeactivateUsers:false,canManagePermissions:false,canManageFolders:false},
    regional_hr_engineer: {label:'Hududiy filial xodimlar bilan ishlash bo‘yicha 2-toifali muhandisi',level:51,createRoles:[],canCreateUsers:false,canDeactivateUsers:false,canManagePermissions:false,canManageFolders:false},
    regional_press_secretary: {label:'Hududiy filial matbuot kotibi',level:49,createRoles:[],canCreateUsers:false,canDeactivateUsers:false,canManagePermissions:false,canManageFolders:false},
    regional_tb_chief: {
      label: 'Hududiy filial mehnatni muhofaza qilish va xavfsizlik texnikasi xizmati boshlig‘i', level: 82,
      createRoles: ['regional_tb_operations_engineer','regional_tb_engineer','regional_fire_safety_engineer','tb_engineer'], canCreateUsers: true, canDeactivateUsers: true, canManagePermissions: true, canManageFolders: false
    },
    regional_tb_operations_engineer: {
      label: 'Mehnatni muhofaza qilish va xavfsizlik texnikasi xizmatining ekspluatatsiya bo‘yicha muhandisi', level: 80,
      createRoles: [], canCreateUsers: false, canDeactivateUsers: false, canManagePermissions: false, canManageFolders: false
    },
    regional_tb_engineer: {
      label: 'Mehnatni muhofaza qilish va xavfsizlik texnikasi muhandisi', level: 80,
      createRoles: [], canCreateUsers: false, canDeactivateUsers: false, canManagePermissions: false, canManageFolders: false
    },
    regional_fire_safety_engineer: {
      label: 'Mehnatni muhofaza qilish va xavfsizlik texnikasi xizmatining yong‘in xavfsizligi bo‘yicha yetakchi muhandisi', level: 80,
      createRoles: [], canCreateUsers: false, canDeactivateUsers: false, canManagePermissions: false, canManageFolders: false
    },
    tb_engineer: {
      label: 'Mehnatni muhofaza qilish, xavfsizlik texnikasi va ekspluatatsiya bo‘yicha muhandis (tuman/shahar)', level: 75,
      createRoles: [], canCreateUsers: false, canDeactivateUsers: false, canManagePermissions: false, canManageFolders: false
    },
    askue_chief_engineer: {label:'ASKUE bosh muhandisi',level:70,hidden:true,createRoles:[],canCreateUsers:false,canDeactivateUsers:false,canManagePermissions:false,canManageFolders:false},
    sales_chief: {label:'Sotish bo‘limi boshlig‘i',level:70,hidden:true,createRoles:[],canCreateUsers:false,canDeactivateUsers:false,canManagePermissions:false,canManageFolders:false},
    askue_sales_deputy: {
      label:'Energosotish (ASKUE) masalalari bo‘yicha boshliq o‘rinbosari',level:72,
      createRoles:['energy_flow_control_engineer','askue_group_head','askue_group_engineer','askue_group_operator','askue_group_electrician'],
      canCreateUsers:true,canDeactivateUsers:true,canManagePermissions:true,canManageFolders:false
    },
    energy_flow_control_engineer: {label:'Elektr energiyasi oqimlarini nazorat qilish va hisobga olish bo‘yicha muhandis',level:64,createRoles:[],canCreateUsers:false,canDeactivateUsers:false,canManagePermissions:false,canManageFolders:false},
    askue_group_head: {label:'Elektr energiyasini hisobga olish va nazorat qilishning avtomatlashtirilgan tizimi guruhi boshlig‘i',level:63,createRoles:[],canCreateUsers:false,canDeactivateUsers:false,canManagePermissions:false,canManageFolders:false},
    askue_group_engineer: {label:'Elektr energiyasini hisobga olish va nazorat qilishning avtomatlashtirilgan tizimi guruhi muhandisi',level:58,createRoles:[],canCreateUsers:false,canDeactivateUsers:false,canManagePermissions:false,canManageFolders:false},
    askue_group_operator: {label:'Elektr energiyasini hisobga olish va nazorat qilishning avtomatlashtirilgan tizimi guruhi operatori',level:32,createRoles:[],canCreateUsers:false,canDeactivateUsers:false,canManagePermissions:false,canManageFolders:false},
    askue_group_electrician: {label:'Elektr energiyasini hisobga olish va nazorat qilishning avtomatlashtirilgan tizimi guruhi elektromontyori',level:26,createRoles:[],canCreateUsers:false,canDeactivateUsers:false,canManagePermissions:false,canManageFolders:false},
    pto_engineer: {
      label: 'Ishlab chiqarish-texnika bo‘limi muhandisi (PTO)', level: 65,
      createRoles: [], canCreateUsers: false, canDeactivateUsers: false, canManagePermissions: false, canManageFolders: false
    },
    network_maintenance_engineer: {
      label: 'Elektr tarmoqlarini ta’mirlash va ekspluatatsiya qilishni tashkil qilish bo‘yicha muhandis', level: 66,
      createRoles: [], canCreateUsers: false, canDeactivateUsers: false, canManagePermissions: false, canManageFolders: false
    },
    document_technician: {
      label: 'Hujjatlar bo‘yicha texnik', level: 68,
      createRoles: [], canCreateUsers: false, canDeactivateUsers: false, canManagePermissions: false, canManageFolders: false
    },
    chief_dispatcher: {
      label: 'Katta dispetcher', level: 60,
      createRoles: ['dispatcher','tchb_electrician','tchb_driver'],
      canCreateUsers: true, canDeactivateUsers: true, canManagePermissions: true, canManageFolders: false
    },
    master: {
      label: 'Ustalik joyi ustasi', level: 55,
      createRoles: ['electrician'],
      canCreateUsers: true, canDeactivateUsers: true, canManagePermissions: true, canManageFolders: false
    },
    adli_kard_engineer: {
      label: 'Adli kadr muhandisi', level: 50, hidden:true,
      createRoles: [], canCreateUsers: false, canDeactivateUsers: false, canManagePermissions: false, canManageFolders: false
    },
    dispatcher: {
      label: 'Dispetcher', level: 30,
      createRoles: [], canCreateUsers: false, canDeactivateUsers: false, canManagePermissions: false, canManageFolders: false
    },
    tchb_electrician: {
      label: 'Tezkor chiqish brigadasi elektromontyori', level: 29,
      createRoles: [], canCreateUsers: false, canDeactivateUsers: false, canManagePermissions: false, canManageFolders: false
    },
    tchb_driver: {
      label: 'Tezkor chiqish brigadasi elektromontyor-haydovchisi', level: 28,
      createRoles: [], canCreateUsers: false, canDeactivateUsers: false, canManagePermissions: false, canManageFolders: false
    },
    driver: {
      label: 'Haydovchi', level: 28,
      createRoles: [], canCreateUsers: false, canDeactivateUsers: false, canManagePermissions: false, canManageFolders: false
    },
    tractor_operator: {
      label: 'Traktorchi', level: 27,
      createRoles: [], canCreateUsers: false, canDeactivateUsers: false, canManagePermissions: false, canManageFolders: false
    },
    electrician: {
      label: 'Taqsimlash elektr tarmoqlaridan foydalanish va ularga xizmat ko‘rsatish elektromontyori', level: 25,
      createRoles: [], canCreateUsers: false, canDeactivateUsers: false, canManagePermissions: false, canManageFolders: false
    },
    duty_electrician: {
      label: 'Taqsimlovchi qurilmalarga xizmat ko‘rsatish va ularni ta’mirlash bo‘yicha navbatchi elektromontyor', level: 25,
      createRoles: [], canCreateUsers: false, canDeactivateUsers: false, canManagePermissions: false, canManageFolders: false
    },
    accountant: {
      label: 'Hisobchi', level: 24,
      createRoles: [], canCreateUsers: false, canDeactivateUsers: false, canManagePermissions: false, canManageFolders: false
    },
    contract_service_engineer: {
      label: 'Davlat va shartnomaviy xizmatlar ko‘rsatish bo‘yicha muhandis', level: 48,
      createRoles: [], canCreateUsers: false, canDeactivateUsers: false, canManagePermissions: false, canManageFolders: false
    },
    execution_discipline_inspector: {
      label: 'Ijro intizomi va murojaatlarni ko‘rib chiqish bo‘yicha inspektor', level: 42,
      createRoles: [], canCreateUsers: false, canDeactivateUsers: false, canManagePermissions: false, canManageFolders: false
    },
    warehouse_manager: {
      label: 'Ombor mudiri', level: 35,
      createRoles: [], canCreateUsers: false, canDeactivateUsers: false, canManagePermissions: false, canManageFolders: false
    },
    gardener: {
      label: 'Bog‘bon', level: 15,
      createRoles: [], canCreateUsers: false, canDeactivateUsers: false, canManagePermissions: false, canManageFolders: false
    },
    cleaner: {
      label: 'Farrosh', level: 14,
      createRoles: [], canCreateUsers: false, canDeactivateUsers: false, canManagePermissions: false, canManageFolders: false
    },
    guard: {
      label: 'Qorovul', level: 13,
      createRoles: [], canCreateUsers: false, canDeactivateUsers: false, canManagePermissions: false, canManageFolders: false
    },
    employee: {
      label: 'Hodim', level: 20, hidden:true,
      createRoles: [], canCreateUsers: false, canDeactivateUsers: false, canManagePermissions: false, canManageFolders: false
    }
  };


  // Display groups do not grant management permissions or change folder ownership.
  const branchServices = {
    "leadership": "Filial rahbariyati",
    "special": "Maxsus bo‘lim",
    "hr": "Xodimlar bilan ishlash bo‘limi",
    "press": "Matbuot kotibi",
    "compliance": "Korrupsiyaga qarshi kurashish va komplayens-nazorat bo‘limi",
    "legal": "Yuridik bo‘lim",
    "discipline": "Ijro intizomini nazorat qilish guruhi",
    "appeals": "Murojaatlar bilan ishlash guruhi",
    "office": "Ish yuritish guruhi",
    "economics": "Reja-iqtisod bo‘limi",
    "analysis": "Yig‘ma-axborot tahlil bo‘limi",
    "facilities": "Xo‘jalik ishlari guruhi",
    "medical": "Tibbiyot punkti",
    "finance": "Markaziy buxgalteriya",
    "supply": "Moddiy ta’minot bo‘limi",
    "warehouse": "Markaziy ombor",
    "safety": "Mehnatni muhofaza qilish va xavfsizlik texnikasi xizmati",
    "it": "Axborot texnologiyalari va aloqa vositalariga xizmat ko‘rsatish bo‘limi",
    "technical": "Ishlab chiqarish-texnika xizmati",
    "housing": "Ko‘p qavatli binolarga xizmat ko‘rsatish bo‘limi",
    "flows": "Elektr energiyasi oqimlari va yo‘qotishlarini hisobga olish va tahlil qilish bo‘limi",
    "metering": "ASKUE tizimini joriy etish va hisoblagichlar ekspluatatsiyasi bo‘limi",
    "monitoring": "Elektr energiyasidan foydalanish qoidalari va noqonuniy ulanishlarni monitoring qilish sektori",
    "transformer": "Transformatorlarni ta’mirlash sexi",
    "insulation": "O‘ta kuchlanishdan himoya qilish va izolyatsiyani sinash sektori",
    "relay": "Rele himoyasi, avtomatika va metrologiya sektori",
    "critical": "O‘ta muhim obyektlar bilan ishlash xizmati",
    "operations": "Vaziyatlarni monitoring qilish bo‘limi",
    "callcenter": "Qo‘ng‘iroqlar markazi",
    "communications": "Dispetcherlik va texnologik boshqaruv vositalari xizmati",
    "equipment": "Elektr qurilmalariga xizmat ko‘rsatish va ta’mirlash xizmati",
    "transport": "Avtotransport va mexanizmlar xizmati",
    "construction": "Qurilish-ta’mirlash uchastkasi",
    "capital": "Kapital qurilish bo‘limi",
    "contracts": "Davlat va shartnomaviy xizmatlar ko‘rsatish bo‘limi",
    "design": "Loyiha-smeta hujjatlarini ishlab chiqish bo‘limi",
    "concrete": "Temir-beton tayanchlar va travers mahsulotlari ishlab chiqarish sexi",
    "union": "Kasaba uyushmasi qo‘mitasi"
};
  const serviceNames = {...branchServices, district:'TET va ShET',general:'Bo‘limi aniqlanmagan'};
  const productionServices = new Set([
    "transformer",
    "insulation",
    "relay",
    "critical",
    "equipment",
    "transport",
    "construction",
    "concrete"
]);
  function serviceGroup(key){
    return productionServices.has(key)?'production':'management';
  }
  function isBranchName(name){
    return /(?:^|[\s-])(?:hf|ҳф|хф)(?:$|[\s-])|hududiy filial|ҳудудий филиал|viloyat(?:i)?$/iu.test(String(name||'').trim());
  }
  const serviceByRole = {
    "regional_tb_chief": "safety",
    "regional_tb_operations_engineer": "safety",
    "regional_tb_engineer": "safety",
    "regional_fire_safety_engineer": "safety",
    "regional_hr_head": "hr",
    "regional_training_specialist": "hr",
    "regional_hr_engineer": "hr",
    "regional_special_department_head": "special",
    "regional_secret_mobilization_engineer": "special",
    "gardener": "facilities",
    "cleaner": "facilities",
    "guard": "facilities",
    "warehouse_manager": "supply"
};
  for(const role of ['regional_director','regional_chief_engineer','regional_energy_flow_deputy','regional_capital_construction_deputy','regional_deputy_chief_engineer']){
    serviceByRole[role]='leadership';
  }
  Object.assign(serviceByRole,{regional_press_secretary:'press',warehouse_manager:'warehouse'});
  const branchDefaults={driver:'transport',tractor_operator:'transport',pto_engineer:'technical',contract_service_engineer:'contracts',execution_discipline_inspector:'discipline'};
  const parentTitles = {management:'Boshqarma', production:'Ishlab chiqarish bazasi'};
  const staffTitles = {
    "chief_accountant": [
        "finance",
        "Bosh hisobchi"
    ],
    "deputy_accountant": [
        "finance",
        "Bosh hisobchi o‘rinbosari"
    ],
    "payroll_accountant": [
        "finance",
        "Ish haqi bo‘yicha hisobchi"
    ],
    "capital_accountant": [
        "finance",
        "Kapital qurilish hisobi bo‘yicha yetakchi hisobchi"
    ],
    "asset_accountant": [
        "finance",
        "Asosiy vositalar hisob-kitobi bo‘yicha yetakchi hisobchi"
    ],
    "materials_accountant": [
        "finance",
        "Moddiy boyliklar bo‘yicha hisobchi"
    ],
    "facilities_head": [
        "facilities",
        "Xo‘jalik bo‘limi mudiri"
    ],
    "production_cleaner": [
        "facilities",
        "Ishlab chiqarish xonalari farroshi"
    ],
    "doorman": [
        "facilities",
        "Dorbon"
    ],
    "archivist": [
        "facilities",
        "Ma’naviyat va ma’rifat ishlari bilan birga arxiv ishini yuritish bo‘yicha arxivchi"
    ],
    "nurse": [
        "medical",
        "Hamshira"
    ],
    "planning_head": [
        "economics",
        "Reja-iqtisod bo‘limi boshlig‘i"
    ],
    "planning_economist": [
        "economics",
        "Reja-iqtisod bo‘limi iqtisodchisi"
    ],
    "cost_economist": [
        "economics",
        "Smeta xarajatlari va moliyaviy-xo‘jalik faoliyati tahlili bo‘yicha yetakchi iqtisodchi"
    ],
    "labor_economist": [
        "economics",
        "Mehnatni me’yorlashtirish bo‘yicha yetakchi iqtisodchi"
    ],
    "hr_training_engineer": [
        "hr",
        "Xodimlarni tayyorlash bo‘yicha muhandis"
    ],
    "legal_head": [
        "legal",
        "Yuridik bo‘lim boshlig‘i"
    ],
    "legal_counsel": [
        "legal",
        "Yuriskonsult"
    ],
    "special_engineer": [
        "special",
        "Maxsus bo‘lim muhandisi"
    ],
    "supply_head": [
        "supply",
        "Moddiy ta’minot bo‘limi boshlig‘i"
    ],
    "supply_economist": [
        "supply",
        "Moddiy ta’minot bo‘limi yetakchi iqtisodchisi"
    ],
    "supply_engineer": [
        "supply",
        "Moddiy ta’minot bo‘limi butlovchi muhandisi"
    ],
    "software_engineer": [
        "it",
        "Axborot texnologiyalari va aloqa vositalariga xizmat ko‘rsatish bo‘limi muhandis-dasturchisi"
    ],
    "cybersecurity_specialist": [
        "it",
        "Kiberxavfsizlik bo‘yicha yetakchi mutaxassis"
    ],
    "design_economist": [
        "design",
        "Loyiha-smeta hujjatlarini ishlab chiqish bo‘limi yetakchi iqtisodchisi"
    ],
    "storekeeper": [
        "district",
        "Omborchi"
    ],
    "compliance_head": [
        "compliance",
        "Korrupsiyaga qarshi kurashish va komplayens-nazorat bo‘limi boshlig‘i"
    ],
    "compliance_specialist": [
        "compliance",
        "Korrupsiyaga qarshi kurashish va komplayens-nazorat bo‘limi bosh mutaxassisi"
    ],
    "general_operator": [
        "general",
        "Operator"
    ],
    "discipline_head": [
        "discipline",
        "Ijro intizomini nazorat qilish guruhi boshlig‘i"
    ],
    "discipline_engineer": [
        "discipline",
        "Ijro intizomini nazorat qilish bo‘yicha muhandis"
    ],
    "appeals_head": [
        "appeals",
        "Murojaatlar bilan ishlash guruhi boshlig‘i"
    ],
    "appeals_inspector": [
        "appeals",
        "Murojaatlar bilan ishlash bo‘yicha inspektor"
    ],
    "secretary": [
        "office",
        "Ish yuritish guruhi kotibasi"
    ],
    "bookbinder": [
        "office",
        "Hujjatlarni muqovalovchi"
    ],
    "clerk": [
        "office",
        "Ish yurituvchi"
    ]
};
  // v99 office staff were exempt. Technical jobs use the regular exam flow.
  const officeExemptRoles=Object.keys(staffTitles);
  const specialistTitles={
    regional_hr_first_engineer: ["hr", "Xodimlar bilan ishlash bo‘yicha 1-toifali muhandis"],
    analysis_head: ["analysis", "Yig‘ma-axborot tahlil bo‘limi boshlig‘i – direktor yordamchisi"],
    analysis_engineer: ["analysis", "Yig‘ma-axborot tahlil bo‘limi muhandisi"],
    plumber: ["facilities", "Santexnik"],
    lead_materials_accountant: ["finance", "Moddiy boyliklar bo‘yicha yetakchi hisobchi"],
    corporate_procurement_specialist: ["supply", "Korporativ xaridlar bo‘yicha mutaxassis"],
    loader: ["warehouse", "Yuk tashuvchi"],
    it_head: ["it", "Axborot texnologiyalari va aloqa vositalariga xizmat ko‘rsatish bo‘limi boshlig‘i"],
    it_foreman: ["it", "Axborot texnologiyalari va aloqa vositalariga xizmat ko‘rsatish ustasi"],
    network_programmer: ["it", "Kompyuter aloqalari dasturchisi"],
    communications_electrician: ["it", "Aloqa elektromontyori"],
    telephone_operator: ["it", "Telefonist"],
    technical_head: ["technical", "Ishlab chiqarish-texnika xizmati boshlig‘i"],
    technical_deputy: ["technical", "Ishlab chiqarish-texnika xizmati boshlig‘i o‘rinbosari"],
    technical_lead_engineer: ["technical", "Ishlab chiqarish-texnika xizmati yetakchi muhandisi"],
    standards_specialist: ["technical", "Metodologiya va standartlashtirish bo‘yicha bosh mutaxassis"],
    equipment_lead_engineer: ["technical", "Elektr uskunalarini ta’mirlash va ulardan foydalanish bo‘yicha yetakchi muhandis"],
    networks_lead_engineer: ["technical", "Elektr tarmoqlarini ta’mirlash va ekspluatatsiya qilishni tashkil etish bo‘yicha yetakchi muhandis"],
    networks_operations_engineer: ["technical", "Elektr tarmoqlari va uskunalarini ekspluatatsiya qilish va ta’mirlashni tashkil etish bo‘yicha muhandis"],
    equipment_operations_engineer: ["technical", "Elektr uskunalarini ta’mirlash va ulardan foydalanish bo‘yicha muhandis"],
    networks_estimator: ["technical", "Elektr tarmoqlarini ta’mirlash va ekspluatatsiya qilish bo‘yicha muhandis-smetachi"],
    housing_head: ["housing", "Ko‘p qavatli binolarga xizmat ko‘rsatish bo‘limi boshlig‘i"],
    housing_lead_engineer: ["housing", "Ko‘p qavatli binolar elektr tarmoqlarini ta’mirlash va ulardan foydalanishni tashkil etish bo‘yicha yetakchi muhandis"],
    housing_engineer: ["housing", "Ko‘p qavatli binolar elektr tarmoqlarini ta’mirlash va ulardan foydalanishni tashkil etish bo‘yicha muhandis"],
    flow_analysis_head: ["flows", "Elektr energiyasi oqimlari va yo‘qotishlarini hisobga olish va tahlil qilish bo‘limi boshlig‘i"],
    flow_analysis_engineer: ["flows", "Elektr energiyasi oqimlari va yo‘qotishlarini hisobga olish va tahlil qilish bo‘limi muhandisi"],
    metering_head: ["metering", "ASKUE tizimini joriy etish va hisoblagichlar ekspluatatsiyasi bo‘limi boshlig‘i"],
    metering_engineer: ["metering", "ASKUE tizimini joriy etish va hisoblagichlar ekspluatatsiyasi bo‘limi muhandisi"],
    connections_head: ["monitoring", "Elektr energiyasidan foydalanish qoidalari va noqonuniy ulanishlarni monitoring qilish sektori boshlig‘i"],
    connections_engineer: ["monitoring", "Elektr energiyasidan foydalanish qoidalari va noqonuniy ulanishlarni monitoring qilish sektori muhandisi"],
    transformer_head: ["transformer", "Transformatorlarni ta’mirlash sexi boshlig‘i"],
    transformer_foreman: ["transformer", "Transformatorlarni ta’mirlash ustasi"],
    branch_document_technician: ["transformer", "Filial xizmatining hujjatlar bo‘yicha texnigi"],
    transformer_electrician: ["transformer", "Transformator sexi elektromontyori"],
    electric_welder: ["transformer", "Elektr payvandchi"],
    equipment_electrician: ["transformer", "Elektr jihozlariga xizmat ko‘rsatish va ta’mirlash elektromontyori"],
    equipment_fitter: ["transformer", "Elektr uskunalariga xizmat ko‘rsatish va ta’mirlash elektr chilangari"],
    insulation_head: ["insulation", "O‘ta kuchlanishdan himoya va izolyatsiyani sinash sektori boshlig‘i"],
    insulation_deputy: ["insulation", "O‘ta kuchlanishdan himoya va izolyatsiyani sinash sektori boshlig‘i o‘rinbosari"],
    insulation_foreman: ["insulation", "Sinov sektori ustasi"],
    insulation_engineer: ["insulation", "Sinov sektori muhandisi"],
    chemistry_technician: ["insulation", "Kimyo laboranti"],
    insulation_electrician: ["insulation", "Sinov sektori elektromontyori"],
    cable_installer: ["insulation", "Kabel liniyalarini montaj qilish va ta’mirlash elektromontyori"],
    testing_electrician: ["insulation", "Sinov va o‘lchovlar elektromontyori"],
    relay_head: ["relay", "Rele himoyasi, avtomatika va metrologiya sektori boshlig‘i"],
    relay_lead_engineer: ["relay", "Rele himoyasi, avtomatika va metrologiya bo‘yicha yetakchi muhandis"],
    relay_foreman: ["relay", "Rele himoyasi, avtomatika va metrologiya ustasi"],
    relay_electrician: ["relay", "Rele himoyasi va avtomatika apparatlarini ta’mirlash elektromontyori"],
    critical_head: ["critical", "O‘ta muhim obyektlar bilan ishlash xizmati boshlig‘i"],
    critical_engineer: ["critical", "O‘ta muhim obyektlarga xizmat ko‘rsatish muhandisi"],
    critical_foreman: ["critical", "O‘ta muhim obyektlar bo‘yicha usta"],
    critical_electrician: ["critical", "O‘ta muhim obyektlarga xizmat ko‘rsatish elektromontyori"],
    operations_head: ["operations", "Vaziyatlarni monitoring qilish bo‘limi boshlig‘i"],
    monitoring_senior_dispatcher: ["operations", "Monitoring bo‘limi katta dispetcheri"],
    monitoring_dispatcher: ["operations", "Monitoring bo‘limi dispetcheri"],
    call_center_operator: ["callcenter", "Qo‘ng‘iroqlar markazi navbatchi operatori"],
    equipment_head: ["equipment", "Elektr qurilmalariga xizmat ko‘rsatish va ta’mirlash xizmati boshlig‘i"],
    switchgear_lead_engineer: ["equipment", "Taqsimlovchi qurilmalar uskunalarini ta’mirlash va ulardan foydalanishni tashkil etish bo‘yicha yetakchi muhandis"],
    equipment_foreman: ["equipment", "Elektr qurilmalariga xizmat ko‘rsatish va ta’mirlash ustasi"],
    switchgear_fitter: ["equipment", "Taqsimlovchi qurilmalar uskunalarini ta’mirlash elektr chilangari"],
    transport_head: ["transport", "Avtotransport va mexanizmlar xizmati boshlig‘i"],
    mechanic: ["transport", "Mexanik"],
    special_mechanic: ["transport", "Maxsus texnikalar bo‘yicha mexanik"],
    transport_dispatcher: ["transport", "Avtotransport dispetcheri"],
    road_safety_lead_engineer: ["transport", "Yo‘l harakati xavfsizligi bo‘yicha yetakchi muhandis"],
    excavator_driver: ["transport", "Ekskavator-yuklagich haydovchisi"],
    bus_driver: ["transport", "Avtobus haydovchisi"],
    vehicle_fitter: ["transport", "Avtomobillarni ta’mirlash chilangari"],
    crane_driver: ["transport", "Avtokran haydovchisi"],
    drilling_operator: ["transport", "Burg‘ulovchi mashina mashinisti"],
    tractor_machinist: ["transport", "Traktorchi-mashinist"],
    crane_operator: ["transport", "Yuk ko‘tarish krani mashinisti"],
    rigger: ["transport", "Yukni iluvchi va yechuvchi ishchi"],
    construction_senior_foreman: ["construction", "Qurilish-ta’mirlash uchastkasi katta ustasi"],
    bricklayer: ["construction", "Tosh teruvchi"],
    painter: ["construction", "Bo‘yoqchi"],
    carpenter: ["construction", "Duradgor"],
    capital_head: ["capital", "Kapital qurilish bo‘limi boshlig‘i"],
    capital_deputy: ["capital", "Kapital qurilish bo‘limi boshlig‘i o‘rinbosari"],
    capital_lead_engineer: ["capital", "Kapital qurilish bo‘limi yetakchi muhandisi"],
    technical_supervision_engineer: ["capital", "Texnik nazorat bo‘yicha muhandis"],
    contracts_head: ["contracts", "Davlat va shartnomaviy xizmatlar bo‘limi boshlig‘i"],
    contracts_lead_engineer: ["contracts", "Davlat va shartnomaviy xizmatlar bo‘yicha yetakchi muhandis"],
    contracts_estimator: ["contracts", "Davlat va shartnomaviy xizmatlar bo‘yicha muhandis-smetachi"],
    design_head: ["design", "Loyiha-smeta hujjatlarini ishlab chiqish bo‘limi boshlig‘i"],
    project_chief_engineer: ["design", "Loyiha bosh muhandisi"],
    design_lead_engineer: ["design", "Loyiha-smeta bo‘limi yetakchi muhandisi"],
    estimate_engineer: ["design", "Muhandis-smetachi"],
    design_engineer: ["design", "Loyihachi muhandis"],
    concrete_head: ["concrete", "Temir-beton tayanchlar va traverslar ishlab chiqarish sexi boshlig‘i"],
    workshop_accountant: ["concrete", "Sex hisobchisi"],
    production_foreman: ["concrete", "Ishlab chiqarish ustasi"],
    process_engineer: ["concrete", "Muhandis-texnolog"],
    production_operator: ["concrete", "Ishlab chiqarish sexi operatori"],
    facility_worker: ["concrete", "Xo‘jalik ishchisi"],
    consumer_electrician: ["district", "Elektr energiyasi iste’molchilari bilan ishlash elektromontyori"],
    gas_welder: ["district", "Elektr-gaz payvandchi"],
    cable_foreman: ["district", "Kabel liniyalarini ta’mirlash va ularga xizmat ko‘rsatish uchastkasi ustasi"],
    cable_mapping_electrician: ["district", "Kabel tarmoqlarini eskizlash bo‘yicha elektromontyor"],
    housing_electrician: ["district", "Ko‘p qavatli turar joy binolariga xizmat ko‘rsatish elektromontyori"],
    construction_electrician: ["district", "Elektr tarmoqlariga xizmat ko‘rsatish va qurish elektromontyori"],
    cable_maintenance_electrician: ["district", "Kabel tarmoqlariga xizmat ko‘rsatish va ta’mirlash elektromontyori"],
    union_chair: ["union", "Kasaba uyushmasi qo‘mitasi raisi"],
    union_accountant: ["union", "Kasaba uyushmasi qo‘mitasi hisobchisi"]
  };
  Object.assign(staffTitles,specialistTitles);
  const addedStaffRoles=Object.keys(staffTitles);
  const optionalZoneRoles=new Set(['driver','tractor_operator','cable_installer','gas_welder','cable_foreman','cable_mapping_electrician','housing_electrician','construction_electrician','cable_maintenance_electrician','crane_driver','tractor_machinist']);
  const sharedServices={
    telephone_operator:['it','communications'], loader:['warehouse','transport'],
    branch_document_technician:['transformer','insulation','transport'], nurse:['medical','transport'],
    cleaner:['facilities','transformer','concrete'], doorman:['facilities','concrete']
  };
  for(const [role,[service,label]] of Object.entries(staffTitles)){
    ROLE_DEFS[role]={label,level:20,createRoles:[],canCreateUsers:false,canDeactivateUsers:false,canManagePermissions:false,canManageFolders:false};
    serviceByRole[role]=service;
  }
  ROLE_DEFS.super_admin.createRoles.push(...addedStaffRoles);

  const DIRECTOR_ROLES=new Set(['director','regional_director','district_director']);
  const CHIEF_ENGINEER_ROLES=new Set(['chief_engineer','regional_chief_engineer','district_chief_engineer']);
  const TERRITORIAL_MANAGER_ROLES=new Set([...DIRECTOR_ROLES,...CHIEF_ENGINEER_ROLES]);
  const DISPATCHER_GROUP_ROLES=new Set(['chief_dispatcher','dispatcher','tchb_electrician','tchb_driver']);
  const ASKUE_DEPARTMENT_ROLES=new Set(['askue_sales_deputy','energy_flow_control_engineer','askue_group_head','askue_group_engineer','askue_group_operator','askue_group_electrician']);
  const ASKUE_ELEMENT_EDITOR_ROLES=new Set(ASKUE_DEPARTMENT_ROLES);
  const MANAGEMENT_ROLES=new Set(['regional_director','regional_chief_engineer','regional_energy_flow_deputy','regional_capital_construction_deputy','regional_deputy_chief_engineer','regional_special_department_head','regional_secret_mobilization_engineer','regional_hr_head','regional_training_specialist','regional_hr_engineer','regional_press_secretary']);
  const SUPPORT_ROLES=new Set(['unassigned',...addedStaffRoles,'document_technician','contract_service_engineer','execution_discipline_inspector','warehouse_manager','gardener','cleaner','guard']);
  const MINIMAL_SUPPORT_ROLES=new Set(['unassigned',...addedStaffRoles,'execution_discipline_inspector','warehouse_manager','gardener','cleaner','guard']);
  const PERMIT_EXEMPT_ROLES=new Set(['unassigned',...officeExemptRoles,'regional_special_department_head','document_technician','execution_discipline_inspector','warehouse_manager','gardener','cleaner','guard','regional_hr_head','regional_training_specialist','regional_hr_engineer','regional_press_secretary','askue_group_operator','accountant']);
  // Oddiy haydovchi ham traktorchi kabi o‘ziga biriktirilgan RES/U/Jni
  // ko‘radi va izoh qoldiradi, lekin elementlarni o‘zgartirmaydi.
  const READ_ONLY_COMMENT_ROLES=new Set(['tractor_operator','driver']);
  const READ_ONLY_VIEW_ROLES=new Set(['network_maintenance_engineer','accountant']);
  // Navbatchi elektromontyor RES/ShET tarkibida ishlaydi; TP/KTP bilan ishlamaydi.
  const NO_ELEMENT_ACCESS_ROLES=new Set(['unassigned',...addedStaffRoles,'duty_electrician']);

  let auth = null;
  let databaseRef = null;
  let currentAccount = null;
  let usersExist = true;
  let creatingFirstAdmin = false;
  let teamUsersCache = {};
  let teamFoldersCache = {};
  let selectedTeamUid = null;
  let usersTeamRef = null;
  let foldersTeamRef = null;
  let workZonesTeamRef = null;
  let teamWorkZonesCache = {};
  let editorFolderLimitRoots = null;
  let editorFolderLocked = false;
  let userEditorMode = 'create';
  let editingTeamUid = null;
  let currentUserLiveRef = null;
  let currentDelegationsRef = null;
  let baseCurrentAccount = null;
  let activeDelegationsCache = {};
  let effectiveDelegation = null;
  let delegationsTeamRef = null;
  let teamTreeExpanded = new Set(['__root__']);
  let teamTreeAutoInitialized = false;
  let userActiveTogglePending = new Set();
  let editorSelectedFolderIds = new Set();
  let folderPickerExpanded = new Set();
  let workZoneSelectedFolderIds = new Set();
  let workZonePickerExpanded = new Set();
  let workZoneTreeExpanded = new Set();
  let workZoneMasterTreeExpanded = new Set(['__root__']);
  let workZoneTreeInitialized = false;
  let editingWorkZoneId = null;
  let userNotificationsRef = null;
  let userNotificationsUid = '';
  let userNotificationsCache = {};
  let communicationTab = 'notifications';
  let notificationsCleanupTimer = null;
  let userMessagesRef = null;
  let userMessagesUid = '';
  let userMessagesCache = {};
  let savedFilesRef = null;
  let savedFilesUid = '';
  let savedFilesCache = {};
  let messagesCleanupTimer = null;
  let messageComposeMode = 'direct';
  let selectedMessageRecipientUid = '';
  let messageRecipientSearchText = '';
  let selectedBroadcastRoles = new Set();
  let messageComposerOpen = false;
  let editingMessageId = '';
  let notificationSettingsRef = null;
  let notificationSettingsUid = '';
  let notificationSettingsCache = {};
  let pushMessaging = null;
  let pushServiceWorkerRegistration = null;
  let pushRegistrationPromise = null;
  let pushRegisteredUid = '';
  let pushCurrentToken = '';
  let pushForegroundBound = false;
  let pushLogoutPending = false;
  let pushLogoutPromise = null;
  let pushStateWritePromise = Promise.resolve();
  let loginSessionId = '';
  let loginSessionToken = '';
  let loginHeartbeatTimer = null;
  let loginHistoryTimer = null;
  let loginHistoryRows = [];
  let loginAuditUsers = {};
  let loginAuditFolders = {};
  let loginAuditOrgLoadedAt = 0;
  let loginHistoryLoadedAt = 0;
  let loginHistoryLoading = false;
  let accessibleFolderCache = new WeakMap();
  let teamSearchTimer = null;
  let teamRenderFrame = 0;
  let teamDetailRefreshPending = false;
  let teamCommunicationRefreshPending = false;
  // Hodimlar oynasi qayta ochilganda Firebase tinglovchilarini uzib-qayta
  // ulash butun Folders/WorkZones ma'lumotini yana yuklatardi. Bir sessiyada
  // ularni faqat bir marta ulaymiz va keyingi ochilishlarda tayyor keshdan
  // foydalanamiz.
  let teamDataBoundUid = '';

  const TELEGRAM_WORKER_URL = 'https://hetk-telegram.husniddin-99-02.workers.dev';
  const SESSION_WORKER_URL = 'https://hetk-consumer-bot.husniddin-99-02.workers.dev';
  const LOGIN_HEARTBEAT_MS = 60 * 1000;
  const FCM_VAPID_PUBLIC_KEY = 'BKdSzJyc3RKdUbVxJs7SyMsZ5iQhJOIRfDWba12LsyHuEOOUSiTe3yXLzhMgoNV488kZG56ySOXRTWE6Ha3JgRQ';
  const MESSAGE_LIFETIME_MS = 365 * 24 * 60 * 60 * 1000;
  const MESSAGE_MAX_FILE_BYTES = 20 * 1024 * 1024;
  const MASS_MESSAGE_ROLES = new Set(['super_admin',...DIRECTOR_ROLES,'republic_tb_engineer',...CHIEF_ENGINEER_ROLES,'regional_tb_chief','regional_tb_operations_engineer','regional_tb_engineer','regional_fire_safety_engineer','tb_engineer','askue_sales_deputy','chief_dispatcher']);
  const DEFAULT_MALE_AVATAR = 'profile-default-male.png';
  const DEFAULT_FEMALE_AVATAR = 'profile-default-female.png';

  function normalizeGender(value){ return value === 'female' ? 'female' : 'male'; }
  function genderLabel(value){ return normalizeGender(value) === 'female' ? 'Ayol' : 'Erkak'; }
  function defaultAvatarUrl(gender){
    const fileName = normalizeGender(gender) === 'female' ? DEFAULT_FEMALE_AVATAR : DEFAULT_MALE_AVATAR;
    return new URL(fileName, document.baseURI).href;
  }
  function telegramProfilePhotoUrl(fileId){
    return fileId ? `${TELEGRAM_WORKER_URL}/telegram/file?file_id=${encodeURIComponent(fileId)}` : '';
  }
  function accountAvatarUrl(account){
    if(account && account.telegramPhotoFileId) return telegramProfilePhotoUrl(account.telegramPhotoFileId);
    if(account && account.photoData) return account.photoData;
    return defaultAvatarUrl(account && account.gender);
  }

  async function employeeTelegramFetch(method, body, isForm){
    if(!auth || !auth.currentUser) throw new Error('Telegram uchun tizimga qayta kiring.');
    async function send(forceRefresh){
      const token = await auth.currentUser.getIdToken(!!forceRefresh);
      const headers = {'Authorization':'Bearer '+token};
      if(!isForm) headers['Content-Type']='application/json';
      return await fetch(`${TELEGRAM_WORKER_URL}/telegram/${method}?channel=employees`,{
        method:'POST',headers,body:isForm ? body : JSON.stringify(body || {})
      });
    }
    let response=await send(false);
    if(response.status===401) response=await send(true);
    let result={};
    try{ result=await response.json(); }catch(_e){}
    if(!response.ok || !result.ok) throw new Error(result.description || result.error || 'Telegram xatosi');
    return result;
  }

  async function messageTelegramFetch(method, body, isForm){
    if(!auth || !auth.currentUser) throw new Error('Telegram uchun tizimga qayta kiring.');
    async function send(forceRefresh){
      const token=await auth.currentUser.getIdToken(!!forceRefresh);
      const headers={'Authorization':'Bearer '+token};
      if(!isForm) headers['Content-Type']='application/json';
      return await fetch(`${TELEGRAM_WORKER_URL}/telegram/${method}?channel=messages`,{
        method:'POST',headers,body:isForm ? body : JSON.stringify(body || {})
      });
    }
    let response=await send(false);
    if(response.status===401) response=await send(true);
    let result={};
    try{result=await response.json();}catch(_e){}
    if(!response.ok || !result.ok) throw new Error(result.description || result.error || 'Telegram xatosi');
    return result;
  }

  function browserPushSupported(){
    return typeof window!=='undefined' && 'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window &&
      typeof firebase!=='undefined' && typeof firebase.messaging==='function';
  }

  function pushDeviceId(){
    const key='hetk_push_device_id';
    let value='';
    try{value=localStorage.getItem(key) || '';}catch(_e){}
    if(!value){
      value=(window.crypto && typeof window.crypto.randomUUID==='function') ? window.crypto.randomUUID() : `device_${Date.now()}_${Math.random().toString(36).slice(2)}`;
      try{localStorage.setItem(key,value);}catch(_e){}
    }
    return value.replace(/[^a-zA-Z0-9_-]/g,'_').slice(0,100);
  }

  function pushOpenLink(kind){
    const url=new URL(window.location.href);
    url.searchParams.set('hetk_push',kind || 'notifications');
    url.hash='';
    return url.href;
  }

  function bindForegroundPush(){
    if(!pushMessaging || pushForegroundBound) return;
    pushForegroundBound=true;
    pushMessaging.onMessage(async payload=>{
      const data=payload&&payload.data||{};
      // V40: old or shared browser tokens must never show a different user's push.
      const intended=String(data.recipientUid||'');
      const signedInUid=String((auth&&auth.currentUser&&auth.currentUser.uid)||'');
      if(!signedInUid||!currentAccount||currentAccount.uid!==signedInUid||pushLogoutPending||intended!==signedInUid)return;
      const kind=String(data.kind||'notifications');
      if(!notificationPreferenceEnabled(kind)) return;
      document.dispatchEvent(new CustomEvent('hetk-push-received',{detail:payload || {}}));
      const notice=payload&&payload.notification||{},notificationId=String(data.notificationId||data.noticeId||data.id||`${Date.now()}-${Math.random().toString(36).slice(2)}`);
      try{
        const registration=pushServiceWorkerRegistration||await navigator.serviceWorker.ready;
        await registration.showNotification(notice.title||data.title||'HETK',{
          body:notice.body||data.body||'Yangi bildirishnoma',icon:'icons/hetk-192.png',badge:'icons/hetk-192.png',
          data:{url:data.link||data.url||pushOpenLink(kind),kind,notificationId},tag:`hetk-${notificationId}`,
          renotify:true,silent:false,vibrate:[220,100,220],timestamp:Number(data.sentAt||Date.now())
        });
      }catch(error){console.warn('HETK bildirishnomasi ko‘rsatilmadi:',error);}
    });
  }

  // V39: Service Worker does not have Firebase Auth. Persist an independent
  // per-origin push session so a signed-out device never displays stale pushes.
  function writeLocalPushSession(active,uid){
    // Serialize login/logout writes: an older async cache.put must not overwrite
    // the status of a subsequent login or a new account on the same browser.
    pushStateWritePromise=pushStateWritePromise.catch(()=>{}).then(async()=>{
      if(!('caches' in window))return;
      const cache=await caches.open('hetk-push-session-v39');
      const key=new URL('__hetk_push_session__',new URL('./',document.baseURI)).href;
      await cache.put(key,new Response(JSON.stringify({active:!!active,uid:String(uid||''),updatedAt:Date.now()}),
        {headers:{'Content-Type':'application/json'}}));
    });
    return pushStateWritePromise;
  }

  async function revokeServerPushDevice(user){
    const deviceId=pushDeviceId();
    const idToken=await user.getIdToken();
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),9000);
    try{
      const response=await fetch(`${TELEGRAM_WORKER_URL}/push/device/revoke`,{
        method:'POST',headers:{'Authorization':'Bearer '+idToken,'Content-Type':'application/json'},
        body:JSON.stringify({deviceId}),signal:controller.signal
      });
      if(!response.ok)throw new Error(`Worker: ${response.status}`);
      const result=await response.json();
      if(!result.ok||!result.revoked)throw new Error('Qurilma push seansi bekor qilinmadi.');
      return true;
    }finally{clearTimeout(timeout);}
  }

  async function revokePushForSignOut(user){
    if(!user) return;
    // A still-running getToken() must finish before revocation (no late re-register).
    if(pushRegistrationPromise)await Promise.race([
      pushRegistrationPromise.catch(()=>null),
      new Promise((_,reject)=>setTimeout(()=>reject(new Error('Push ro‘yxatdan o‘tishi tugamadi.')),10000))
    ]);
    try{
      await revokeServerPushDevice(user);
    }catch(workerError){
      // Compatible with the old deployed Worker until the V39 Worker is published.
      // A timeout avoids an indefinite wait on an offline Firebase RTDB write.
      if(!databaseRef)throw workerError;
      let timer;
      try{
        await Promise.race([
          databaseRef.ref(`PushTokens/${user.uid}/${pushDeviceId()}`).remove(),
          new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('Internet yoki Firebase javob bermayapti.')),7000);})
        ]);
      }finally{clearTimeout(timer);}
    }
    pushRegisteredUid='';pushCurrentToken='';
    try{localStorage.removeItem('hetk_push_uid');}catch(_e){}
    if(pushMessaging && typeof pushMessaging.deleteToken==='function'){
      try{await Promise.race([pushMessaging.deleteToken(),new Promise(resolve=>setTimeout(resolve,3000))]);}
      catch(error){console.warn('Push token mahalliy bekor qilinmadi:',error);}
    }
  }

  async function signOutWithPushCleanup(options){
    if(pushLogoutPromise)return pushLogoutPromise;
    pushLogoutPromise=(async()=>{
      const user=auth&&auth.currentUser;
      if(!user)return;
      pushLogoutPending=true;
      try{
        await writeLocalPushSession(false,user.uid);
        try{await revokePushForSignOut(user);}
        catch(error){
          if(!(options&&options.force))throw error;
          console.warn('Majburiy chiqishda server push yozuvi bekor qilinmadi:',error);
        }
        await writeLocalPushSession(false,user.uid);
        // If device approval is re-enabled later, retire its record before Auth signs out.
        if(window.HETKDeviceSessions&&typeof window.HETKDeviceSessions.endCurrent==='function'){
          try{await window.HETKDeviceSessions.endCurrent();}
          catch(error){console.warn('Qurilma seansini yakunlash:',error);}
        }
        await endLoginTracking(false);
        await auth.signOut();
      }catch(error){
        if(auth&&auth.currentUser&&!(options&&options.force)){
          try{await writeLocalPushSession(true,user.uid);}catch(_e){}
        }
        throw error;
      }finally{pushLogoutPending=false;}
    })();
    try{return await pushLogoutPromise;}finally{pushLogoutPromise=null;}
  }

  async function ensureBrowserPush(requestPermission){
    if(!currentAccount || !databaseRef || pushLogoutPending) return false;
    if(!browserPushSupported()) throw new Error('Bu brauzer bildirishnomani qo‘llamaydi.');
    if(pushRegisteredUid===currentAccount.uid && pushCurrentToken) return true;
    if(pushRegistrationPromise) return await pushRegistrationPromise;
    pushRegistrationPromise=(async()=>{
      let permission=Notification.permission;
      if(permission!=='granted' && requestPermission) permission=await Notification.requestPermission();
      if(permission!=='granted'){
        if(permission==='denied') throw new Error('Brauzer bildirishnomasi bloklangan. Brauzer sozlamasidan ruxsat bering.');
        return false;
      }
      if(typeof firebase.messaging.isSupported==='function'){
        const supported=await firebase.messaging.isSupported();
        if(!supported) throw new Error('Bu brauzer Firebase bildirishnomasini qo‘llamaydi.');
      }
      if(!pushServiceWorkerRegistration){
        // app-install.js bilan aynan bitta service worker URL ishlatiladi.
        // Turli URLlar (?v=... bilan va usiz) bir scope uchun navbatma-navbat
        // faollashib, sahifani cheksiz qayta yuklashiga sabab bo'ladi.
        const workerUrl=new URL('firebase-messaging-sw.js',document.baseURI).href;
        pushServiceWorkerRegistration=await navigator.serviceWorker.register(workerUrl,{scope:'./'});
        await navigator.serviceWorker.ready;
      }
      if(!pushMessaging) pushMessaging=firebase.messaging();
      bindForegroundPush();
      const token=await pushMessaging.getToken({
        vapidKey:FCM_VAPID_PUBLIC_KEY,
        serviceWorkerRegistration:pushServiceWorkerRegistration
      });
      if(!token) throw new Error('Brauzer bildirishnoma kalitini bermadi.');
      const uid=currentAccount.uid;
      if(pushLogoutPending || !auth || !auth.currentUser || auth.currentUser.uid!==uid) return false;
      const deviceId=pushDeviceId();
      // V40: trusted Worker first removes stale copies of this device/token
      // from other accounts. Never enable cross-account delivery on failure.
      const idToken=await auth.currentUser.getIdToken();
      const response=await fetch(`${TELEGRAM_WORKER_URL}/push/device/register`,{
        method:'POST',headers:{Authorization:'Bearer '+idToken,'Content-Type':'application/json'},
        body:JSON.stringify({deviceId,token,userAgent:String(navigator.userAgent||'').slice(0,240)})
      });
      let registration={};try{registration=await response.json();}catch(_e){}
      if(!response.ok||!registration.ok||registration.registered!==true){
        throw new Error('Qurilma push ro‘yxatidan o‘tmadi. Cloudflare V40 kodini tekshiring.');
      }
      if(pushLogoutPending)return false;
      try{localStorage.setItem('hetk_push_uid',uid);}catch(_e){}
      await writeLocalPushSession(true,uid);
      pushRegisteredUid=uid;pushCurrentToken=token;
      return true;
    })();
    try{return await pushRegistrationPromise;}
    finally{pushRegistrationPromise=null;}
  }

  async function pushWorkerFetch(payload){
    if(!auth || !auth.currentUser) throw new Error('Bildirishnoma uchun tizimga qayta kiring.');
    async function send(forceRefresh){
      const token=await auth.currentUser.getIdToken(!!forceRefresh);
      return await fetch(`${TELEGRAM_WORKER_URL}/push/send`,{
        method:'POST',headers:{'Authorization':'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(payload || {})
      });
    }
    let response=await send(false);
    if(response.status===401) response=await send(true);
    let result={};
    try{result=await response.json();}catch(_e){}
    if(!response.ok || !result.ok){
      const detail=result.errors && result.errors[0] && result.errors[0].error;
      throw new Error(detail || result.error || 'Brauzer bildirishnomasi yuborilmadi.');
    }
    return result;
  }

  async function sendBrowserPushToUsers(recipientUids,kind,title,body,data){
    if(!currentAccount || !databaseRef) return {sent:0};
    const recipients=Array.from(new Set((recipientUids || []).filter(Boolean)));
    if(!recipients.length) return {sent:0};
    let sent=0;let registeredDevices=false;const sentAt=Date.now(),notificationId=String(data&&data.notificationId||data&&data.noticeId||data&&data.id||`${sentAt}-${Math.random().toString(36).slice(2)}`);
    for(let index=0;index<recipients.length;index+=20){
      const batch=recipients.slice(index,index+20);
      const result=await pushWorkerFetch({
        recipientUids:batch,
        title:String(title || 'HETK'),body:String(body || 'Yangi bildirishnoma'),
        link:pushOpenLink(kind),ttlSeconds:7*24*60*60,
        data:Object.assign({},data || {},{kind,notificationId,sentAt:String(sentAt)})
      });
      sent+=Number(result.sent || 0);
      if(!result.noRegisteredDevices) registeredDevices=true;
    }
    return {sent,noRegisteredDevices:!registeredDevices};
  }

  async function safeSendBrowserPush(recipientUids,kind,title,body,data){
    try{return await sendBrowserPushToUsers(recipientUids,kind,title,body,data);}
    catch(error){
      const message=error && error.message ? error.message : String(error || 'Noma’lum xato');
      console.warn('HETK push:',message);
      return {sent:0,error:true,message};
    }
  }

  function openPushDestination(){
    let kind='';
    try{kind=new URL(window.location.href).searchParams.get('hetk_push') || '';}catch(_e){}
    if(!['notifications','chats','approvals'].includes(kind)) return;
    communicationTab=kind;
    if(typeof window.openProfileModule==='function') window.openProfileModule();
    const tab=document.querySelector('.hetk-profile-tab[data-profile-tab="messages"]');
    if(tab) tab.click();
    renderCommunicationPane();
    try{
      const url=new URL(window.location.href);url.searchParams.delete('hetk_push');
      history.replaceState(null,'',url.pathname+url.search+url.hash);
    }catch(_e){}
  }

  window.HETKPush={
    sendToUsers:sendBrowserPushToUsers,
    safeSendToUsers:safeSendBrowserPush,
    enable:()=>ensureBrowserPush(true),
    signOut:signOutWithPushCleanup,
    // Do not reveal FCM tokens. Use this for a safe post-deployment diagnosis.
    async status(){
      const user=auth&&auth.currentUser;
      if(!user)return {signedIn:false};
      const row=databaseRef?await databaseRef.ref(`PushTokens/${user.uid}/${pushDeviceId()}`).once('value'):null;
      const record=row&&row.val();
      return {signedIn:true,deviceRegistered:!!(record&&record.token),
        enabled:!!(record&&record.enabled===true),
        notificationPermission:typeof Notification==='undefined'?'unsupported':Notification.permission};
    }
  };

  function shortText(value,max){
    const text=String(value || '').trim();
    return text.length>max ? text.slice(0,max-1)+'…' : text;
  }
  function formatProfileDate(value){
    if(!value) return '—';
    if(typeof value==='string' && /^\d{4}-\d{2}-\d{2}$/.test(value)){
      const p=value.split('-'); return `${p[2]}.${p[1]}.${p[0]}`;
    }
    const d=new Date(value); return Number.isNaN(d.getTime()) ? '—' : d.toLocaleString('uz-UZ');
  }
  function employeeFoldersText(account){
    if(account && account.rootAccess) return "O‘zbekiston — barcha hududlar";
    if(isDispatcherRole(account)) return account.region || 'Biriktirilgan dispetcherlik hududi';
    const ids=Object.keys((account && account.folders) || {}).filter(id=>account.folders[id]);
    if(!ids.length) return 'Biriktirilmagan';
    // Telegram postida joyni tejash uchun bir nechta ruxsatdan faqat
    // birinchisini to‘liq ko‘rsatamiz. Barcha ruxsatlar sayt profilida qoladi.
    return folderPath(ids[0]) || ((teamFoldersCache[ids[0]]||{}).name) || ids[0];
  }
  function employeePermissionsText(account){
    const labels={
      createUsers:'hodim yaratish',deactivateUsers:'bloklash',managePermissions:'ruxsat boshqarish',manageFolders:'papka boshqarish',
      createElements:'element kiritish',editElements:'element tahrirlash',deleteElements:'element o‘chirish',commentElements:'elementga izoh yozish'
    };
    const allowed=Object.keys(labels).filter(key=>hasPermission(key,account)).map(key=>labels[key]);
    return allowed.length ? allowed.join(', ') : 'Oddiy foydalanish';
  }
  function activeDisciplineText(account){
    const now=Date.now();
    const list=Object.values((account && account.disciplinaryActions) || {}).filter(x=>x && (!x.expiresAt || Number(x.expiresAt)>now));
    if(!list.length) return 'Yo‘q';
    return shortText(list.map(x=>(x.type==='reprimand'?'Hayfsan':'Ogohlantirish')+': '+(x.reason||'')).join('; '),120);
  }
  function buildEmployeeTelegramCaption(account){
    const rec=safetyRecord(account);
    const state=permitState(account);
    const exam1=rec.exam1;
    const exam2=rec.exam2;
    const special=specialWorksList(rec);
    const lines=[
      '👤 HODIM PROFILI',
      '',
      `🪪 F.I.Sh: ${account.fullName || '—'}`,
      `🆔 UID: ${account.uid || '—'}`,
      `⚧ Jinsi: ${genderLabel(account.gender)}`,
      `📞 Telefon: ${account.phone || '—'}`,
      `💼 Lavozim: ${getRoleLabel(account)}`,
      `📍 Hudud / U/J: ${account.workZoneName || account.region || '—'}`,
      `📌 Holati: ${account.active===false ? 'Nofaol' : 'Faol'}`,
      `📂 Hudud ruxsati: ${employeeFoldersText(account)}`,
      `🛡 Tizim huquqlari: ${employeePermissionsText(account)}`,
      '',
      '📜 MALAKA GUVOHNOMASI',
      `⚡ XTB guruhi: ${effectiveSafetyGroup(account)}${effectiveSafetyGroup(account)!==(rec.group || 'I') ? ' (muddat sabab I guruh)' : ''}`,
      `🔢 Guvohnoma №: ${rec.certificateNo || '—'}`,
      `1️⃣ XT va reanimatsiya / XTQ: ${formatProfileDate(exam1.examDate)} · ${exam1.grade || '—'} · keyingi ${formatProfileDate(exam1.nextExamDate)}`,
      `2️⃣ Elektr qurilmalar / Yong‘in XQ: ${formatProfileDate(exam2.examDate)} · ${exam2.grade || '—'} · keyingi ${formatProfileDate(exam2.nextExamDate)}`,
      `⚖️ Navbatdan tashqari: ${rec.extraordinaryExam.status==='none'?'Belgilanmagan':extraordinaryScopeLabel(rec.extraordinaryExam.scope)+' · '+rec.extraordinaryExam.status+' · '+formatProfileDate(rec.extraordinaryExam.dueDate)}`,
      `🧰 Maxsus ishlar: ${special.length ? shortText(special.map(item=>item.decision).join(', '),120) : '—'}`,
      `🔳 QR ruxsatnoma: ${rec.publicEnabled && rec.publicCode ? rec.publicCode : 'Faollashtirilmagan'}`,
      `📝 Izoh: ${shortText(rec.notes || '—',100)}`,
      `⚠️ Intizomiy holat: ${activeDisciplineText(account)}`,
      '',
      `➕ Yaratgan: ${account.createdByName || '—'}`,
      `🕒 Yaratilgan: ${formatProfileDate(account.createdAt)}`,
      `🔄 Yangilangan: ${formatProfileDate(account.updatedAt)}`
    ];
    // Guvohnoma talab qilinmaydigan lavozimlarning Telegram profiliga
    // bo'sh XTB guruh/ruxsatnoma ma'lumotlarini yubormaymiz.
    if(PERMIT_EXEMPT_ROLES.has(account.role)){
      const from=lines.indexOf('📜 MALAKA GUVOHNOMASI');
      const to=lines.findIndex(line=>line.startsWith('⚠️ Intizomiy holat:'));
      if(from>=0 && to>from)lines.splice(from,to-from);
    }
    return lines.join('\n').slice(0,1024);
  }

  async function blobFromDataUrl(dataUrl){
    const response=await fetch(dataUrl); return await response.blob();
  }
  async function defaultAvatarBlob(gender){
    const response=await fetch(defaultAvatarUrl(gender),{cache:'no-store'});
    if(!response.ok) throw new Error('Standart profil rasmi topilmadi.');
    return await response.blob();
  }
  async function sendEmployeePhotoPost(account, photoSource){
    const caption=buildEmployeeTelegramCaption(account);
    if(typeof photoSource==='string' && photoSource){
      return await employeeTelegramFetch('sendPhoto',{photo:photoSource,caption},false);
    }
    const blob=photoSource instanceof Blob ? photoSource : await defaultAvatarBlob(account.gender);
    const form=new FormData();
    form.append('photo',blob,'profile.jpg');
    form.append('caption',caption);
    return await employeeTelegramFetch('sendPhoto',form,true);
  }
  async function deleteEmployeePost(messageId){
    if(!messageId) return true;
    let lastError=null;
    for(let attempt=0;attempt<2;attempt++){
      try{await employeeTelegramFetch('deleteMessage',{message_id:messageId},false);return true;}
      catch(e){lastError=e;}
    }
    console.warn('Eski hodim posti o‘chirilmadi:',lastError);
    return false;
  }
  async function latestEmployeeTelegramAccount(uid,account){
    const merged=Object.assign({uid},account || {});
    if(!uid || !databaseRef) return merged;
    try{
      const snapshot=await databaseRef.ref('users/'+uid).once('value');
      const live=snapshot.val() || {};
      // Ro‘yxat xotirasi hali yangilanmagan bo‘lsa ham Telegramdagi mavjud
      // post identifikatorini yo‘qotmaymiz. Aks holda bloklash/faollashtirish
      // bir hodimni kanalda qayta-qayta e’lon qilib yuborishi mumkin.
      ['telegramEmployeeMessageId','telegramPhotoFileId','telegramPhotoKind','telegramUpdatedAt'].forEach(key=>{
        if(Object.prototype.hasOwnProperty.call(live,key)) merged[key]=live[key];
      });
      // Eski data-URL avvalgi ro‘yxat xotirasida qolib ketgan bo‘lsa, har bir
      // guvohnoma tahririni yangi rasm deb qabul qilib qayta post yubormasin.
      // Firebase'dagi qiymat bu maydon uchun asosiy va eng yangi manba.
      if(Object.prototype.hasOwnProperty.call(live,'photoData')) merged.photoData=live.photoData;
      else if(live.telegramPhotoFileId) merged.photoData=null;
    }catch(error){
      console.warn('Hodimning Telegram holati bazadan tekshirilmadi:',error);
    }
    return merged;
  }
  async function syncEmployeeTelegram(uid, account, options){
    options=options || {};
    const merged=await latestEmployeeTelegramAccount(uid,account);
    // Legacy photoData faqat hali Telegram posti yoki rasmi yaratilmagan eski
    // profilni bir martalik ko‘chirish uchun ishlatiladi. Mavjud post borida
    // guvohnoma tahriri rasmni qayta yubormaydi.
    // Postning messageId qiymati bor ekan, telegramPhotoFileId eski profilda
    // yozilmagan bo‘lsa ham mavjud postni qayta yaratmaymiz. Guvohnoma kabi
    // matnli o‘zgarishlar faqat editMessageCaption orqali yangilanadi.
    const useLegacyPhoto=!!merged.photoData && !merged.telegramEmployeeMessageId;
    const legacyBlob=useLegacyPhoto ? await blobFromDataUrl(merged.photoData) : null;
    const newPhoto=options.photoBlob || legacyBlob || null;
    // Guvohnoma yoki oddiy profil ma’lumoti tahririda messageId yo‘qolgan
    // bo‘lsa yangi post yaratmaymiz: Telegram Bot API eski kanal tarixidan
    // hodim postini UID bo‘yicha qidira olmaydi va aks holda nusxalar ko‘payadi.
    const allowCreate=options.allowCreate===true || !!options.photoBlob;
    if(!merged.telegramEmployeeMessageId && !allowCreate){
      throw new Error('Telegramdagi eski hodim postining messageId raqami bazada topilmadi. Yangi nusxa yuborilmadi.');
    }
    const mustRepost=!!newPhoto || (!merged.telegramEmployeeMessageId && allowCreate) || (!!options.replaceDefaultPhoto && !!merged.telegramEmployeeMessageId);
    if(mustRepost){
      const oldMessageId=merged.telegramEmployeeMessageId || null;
      const source=newPhoto || (merged.telegramPhotoFileId && !options.replaceDefaultPhoto ? merged.telegramPhotoFileId : null);
      const sent=await sendEmployeePhotoPost(merged,source);
      const photos=(sent.result && sent.result.photo) || [];
      const lastPhoto=photos[photos.length-1] || {};
      const patch={
        telegramEmployeeMessageId:sent.result.message_id,
        telegramPhotoFileId:lastPhoto.file_id || merged.telegramPhotoFileId || '',
        telegramPhotoKind:newPhoto ? 'custom' : 'default',
        photoData:null,
        telegramUpdatedAt:Date.now()
      };
      await databaseRef.ref('users/'+uid).update(patch);
      await deleteEmployeePost(oldMessageId);
      return Object.assign({},merged,patch);
    }
    try{
      await employeeTelegramFetch('editMessageCaption',{
        message_id:merged.telegramEmployeeMessageId,
        caption:buildEmployeeTelegramCaption(merged)
      },false);
      await databaseRef.ref('users/'+uid+'/telegramUpdatedAt').set(Date.now());
      return merged;
    }catch(e){
      if(String(e.message||'').toLowerCase().includes('message is not modified')) return merged;
      const telegramError=String(e.message||'').toLowerCase();
      // Oddiy tahrirda eski post mavjud bo'lsa, yangi nusxa yubormaymiz.
      // Aks holda vaqtinchalik Telegram xatosi kanalda bir hodimning ikki
      // post bo'lib qolishiga sabab bo'ladi. Faqat eski post haqiqatan
      // topilmagandagina yangisini yaratish xavfsiz.
      const oldPostMissing=telegramError.includes('message to edit not found') || telegramError.includes('message_id_invalid') || telegramError.includes('message id invalid');
      if(!oldPostMissing) throw e;
      // Oddiy guvohnoma tahririda eski ID noto‘g‘ri bo‘lsa ham qayta post
      // yubormaymiz. Bu kanalda eski va yangi nusxalar yig‘ilib qolishining
      // oldini oladi. Yangi post faqat aniq rasm yuklash/yaratish jarayonida.
      if(!allowCreate) throw new Error('Telegramdagi mavjud hodim posti topilmadi. Takroriy post yuborilmadi.');
      const oldMessageId=merged.telegramEmployeeMessageId || null;
      const sent=await sendEmployeePhotoPost(merged,merged.telegramPhotoFileId || null);
      const photos=(sent.result && sent.result.photo) || [];
      const lastPhoto=photos[photos.length-1] || {};
      const patch={telegramEmployeeMessageId:sent.result.message_id,telegramPhotoFileId:lastPhoto.file_id||merged.telegramPhotoFileId||'',telegramUpdatedAt:Date.now(),photoData:null};
      await databaseRef.ref('users/'+uid).update(patch);
      await deleteEmployeePost(oldMessageId);
      return Object.assign({},merged,patch);
    }
  }
  async function safeSyncEmployeeTelegram(uid, account, options){
    let result=account;
    try{result=await syncEmployeeTelegram(uid,account,options);}catch(e){
      console.error('Hodim Telegram posti yangilanmadi:',e);
      if(options && options.showError) alert('Hodim saqlandi, lekin Telegram posti yangilanmadi: '+(e.message||e));
    }
    try{await syncPublicPermit(uid,result);}catch(e){console.warn('QR ruxsatnoma ma’lumoti yangilanmadi:',e);}
    return result;
  }

  function byId(id){ return document.getElementById(id); }

  function normalizeLogin(value){
    return String(value || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9._-]/g, '')
      .replace(/^\.+|\.+$/g, '');
  }

  function normalizeSmsPhone(value){
    let digits=String(value || '').replace(/\D/g,'');
    if(digits.startsWith('00')) digits=digits.slice(2);
    if(digits.length===9) digits='998'+digits;
    else if(digits.length===10 && digits.startsWith('0')) digits='998'+digits.slice(1);
    if(digits.length<10 || digits.length>15) return '';
    return '+'+digits;
  }

  function isMobileSmsDevice(){
    if(navigator.userAgentData && navigator.userAgentData.mobile) return true;
    const ua=navigator.userAgent || '';
    return /Android|iPhone|iPad|iPod|Mobile/i.test(ua) ||
      (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
  }

  function currentSiteAddress(){
    try{
      const url=new URL(document.baseURI);
      url.hash='';
      url.search='';
      if(/\/index\.html$/i.test(url.pathname)) url.pathname=url.pathname.replace(/index\.html$/i,'');
      return url.href;
    }catch(_e){
      return window.location.href.split('#')[0].split('?')[0];
    }
  }

  function buildNewAccountSms(fullName,login,password){
    return [
      'HETK tizimiga kirish ma’lumotlari',
      '',
      'Hodim: '+fullName,
      'Sayt: '+currentSiteAddress(),
      'Login: '+login,
      'Vaqtinchalik parol: '+password,
      '',
      'Iltimos, saytga kirgach login va parolni almashtirib oling.'
    ].join('\n');
  }

  function openNewAccountSms(details){
    const phone=normalizeSmsPhone(details.phone);
    if(!phone) return;
    if(!isMobileSmsDevice()){
      alert('Hodim saqlandi. Tayyor SMS faqat telefonda ochiladi.');
      return;
    }

    const text=buildNewAccountSms(details.fullName,details.login,details.password);
    const isiOS=/iPhone|iPad|iPod/i.test(navigator.userAgent || '') ||
      (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
    const smsUrl=`sms:${phone}${isiOS?'&':'?'}body=${encodeURIComponent(text)}`;

    const old=byId('hetk-sms-launcher');
    if(old) old.remove();
    const launcher=document.createElement('div');
    launcher.id='hetk-sms-launcher';
    launcher.style.cssText='position:fixed;left:12px;right:12px;bottom:18px;z-index:1000002;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;border-radius:12px;background:#082f49;color:#fff;box-shadow:0 8px 30px rgba(0,0,0,.35);font:600 14px/1.35 sans-serif';
    const info=document.createElement('span');
    info.textContent='Hodim saqlandi. SMS ochilmasa:';
    const link=document.createElement('a');
    link.href=smsUrl;
    link.textContent='📩 SMSni ochish';
    link.style.cssText='flex:none;padding:9px 12px;border-radius:8px;background:#0ea5e9;color:#fff;text-decoration:none;font-weight:700';
    const close=document.createElement('button');
    close.type='button';
    close.textContent='×';
    close.setAttribute('aria-label','Yopish');
    close.style.cssText='flex:none;border:0;background:transparent;color:#fff;font-size:24px;line-height:1;cursor:pointer';
    close.addEventListener('click',()=>launcher.remove());
    launcher.append(info,link,close);
    document.body.appendChild(launcher);
    setTimeout(()=>{ if(launcher.isConnected) window.location.href=smsUrl; },80);
    setTimeout(()=>{ if(launcher.isConnected) launcher.remove(); },60000);
  }

  function loginToEmail(login){
    // Eski foydalanuvchilar bilan moslik uchun qoldirilgan legacy email.
    return normalizeLogin(login) + '@hetk.local';
  }

  function loginIndexKey(login){
    const value = normalizeLogin(login);
    try{
      return btoa(value).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/g,'');
    }catch(_e){
      return value.replace(/\./g,'_dot_');
    }
  }

  function makeInternalAuthEmail(){
    const rnd = Math.random().toString(36).slice(2,10);
    return `u${Date.now().toString(36)}${rnd}@hetk-app.com`;
  }

  async function resolveAuthEmail(login){
    const normalized = normalizeLogin(login);
    if(!normalized) return '';
    try{
      const idxSnap = await databaseRef.ref('loginIndex/' + loginIndexKey(normalized)).once('value');
      const idx = idxSnap.val();
      if(idx && idx.authEmail) return String(idx.authEmail);

      // Eski bazani avtomatik ko‘chirish uchun users ichidan login bo‘yicha qidiramiz.
      const usersSnap = await databaseRef.ref('users').orderByChild('login').equalTo(normalized).once('value');
      let foundEmail = '';
      usersSnap.forEach(child => {
        if(foundEmail) return;
        const account = child.val() || {};
        if(account.authEmail) foundEmail = String(account.authEmail);
      });
      if(foundEmail) return foundEmail;
    }catch(_e){}
    return loginToEmail(normalized);
  }

  async function loginAlreadyExists(login, excludeUid){
    const normalized = normalizeLogin(login);
    if(!normalized) return false;
    try{
      const idxSnap = await databaseRef.ref('loginIndex/' + loginIndexKey(normalized)).once('value');
      const idx = idxSnap.val();
      if(idx && idx.uid && idx.uid !== excludeUid) return true;
    }catch(_e){}
    try{
      const usersSnap = await databaseRef.ref('users').orderByChild('login').equalTo(normalized).once('value');
      let exists = false;
      usersSnap.forEach(child => { if(child.key !== excludeUid) exists = true; });
      return exists;
    }catch(_e){ return false; }
  }

  async function ensureLoginIndex(account, user){
    if(!account || !user || !account.login) return account;
    const storedAuthEmail = String(account.authEmail || '');
    const authEmail = String(user.email || account.authEmail || loginToEmail(account.login));
    account.authEmail = authEmail;

    // Kirish loginIndex yozuvini yangilash huquqiga bog‘liq bo‘lmasligi kerak.
    // Oddiy hodimlar loginIndex'ga yoza olmaydi; avvalgi umumiy update shu sabab
    // ularning muvaffaqiyatli Authentication kirishini PERMISSION_DENIED bilan
    // bekor qilardi. Profilning o‘z authEmail maydonini alohida sinxronlaymiz,
    // indeksni esa faqat bunga vakolati bor rollar yangilaydi.
    if(storedAuthEmail !== authEmail){
      try{
        await databaseRef.ref('users/' + user.uid + '/authEmail').set(authEmail);
      }catch(_e){}
    }

    const canMaintainIndex = account.role === 'super_admin' ||
      !!(account.permissions && account.permissions.createUsers === true);
    if(canMaintainIndex){
      try{
        await databaseRef.ref('loginIndex/' + loginIndexKey(account.login)).set({
          uid:user.uid,
          login:normalizeLogin(account.login),
          authEmail,
          active:account.active !== false,
          updatedAt:Date.now()
        });
      }catch(_e){}
    }
    return account;
  }

  function friendlyAuthError(error){
    const code = error && error.code ? error.code : '';
    if(code === 'auth/operation-not-allowed') return "Firebase Authentication'da Email/Password usulini yoqish kerak.";
    if(code === 'auth/invalid-login-credentials' || code === 'auth/wrong-password' || code === 'auth/user-not-found' || code === 'auth/invalid-credential') return 'Login yoki parol noto‘g‘ri.';
    if(code === 'auth/weak-password') return 'Parol kamida 6 ta belgidan iborat bo‘lsin.';
    if(code === 'auth/email-already-in-use') return 'Bu login avval yaratilgan.';
    if(code === 'auth/invalid-email') return 'Login formatida xato bor. Faqat lotin harflari, raqam, nuqta, _ yoki - ishlating.';
    if(code === 'auth/too-many-requests') return 'Urinishlar ko‘payib ketdi. Birozdan keyin qayta urinib ko‘ring.';
    if(code === 'auth/requires-recent-login') return 'Parolni almashtirish uchun qayta kirish kerak.';
    return (error && error.message) ? error.message : 'Noma’lum xatolik yuz berdi.';
  }

  function setMessage(type, text){
    const el = byId('hetk-auth-message');
    if(!el) return;
    el.className = 'hetk-auth-message show ' + type;
    el.textContent = text;
  }

  function clearMessage(){
    const el = byId('hetk-auth-message');
    if(!el) return;
    el.className = 'hetk-auth-message';
    el.textContent = '';
  }

  function setBusy(button, busy, busyText){
    if(!button) return;
    if(busy){
      button.dataset.oldText = button.textContent;
      button.textContent = busyText || 'Kutilmoqda...';
      button.disabled = true;
    }else{
      button.textContent = button.dataset.oldText || button.textContent;
      button.disabled = false;
    }
  }

  function buildAuthUI(){
    if(byId('hetk-auth-overlay')) return;
    const wrap = document.createElement('div');
    wrap.id = 'hetk-auth-overlay';
    wrap.innerHTML = `
      <div class="hetk-auth-card" id="hetk-auth-card">
        <div class="hetk-auth-brand">
          <div class="hetk-auth-logo">⚡</div>
          <h1>HETK Monitoring</h1>
          <p>Hududiy elektr tarmoqlari boshqaruv tizimi</p>
        </div>
        <div class="hetk-auth-body">
          <div id="hetk-auth-message" class="hetk-auth-message"></div>

          <section class="hetk-auth-login">
            <h2 class="hetk-auth-title">Tizimga kirish</h2>
            <p class="hetk-auth-subtitle">Sizga berilgan login va parol orqali tizimga kiring.</p>
            <div class="hetk-auth-field">
              <label for="hetk-login">Login</label>
              <div class="hetk-auth-input-wrap">
                <input class="hetk-auth-input" id="hetk-login" autocomplete="username" placeholder="Masalan: admin">
              </div>
            </div>
            <div class="hetk-auth-field">
              <label for="hetk-password">Parol</label>
              <div class="hetk-auth-input-wrap">
                <input class="hetk-auth-input" id="hetk-password" type="password" autocomplete="current-password" placeholder="Parolingiz">
                <button class="hetk-auth-pass-toggle" type="button" data-toggle-password="hetk-password"><i class="fas fa-eye"></i></button>
              </div>
            </div>
            <button id="hetk-login-btn" class="hetk-auth-primary" type="button">Kirish</button>
            <div id="hetk-first-admin-area" hidden>
              <div class="hetk-auth-sep"></div>
              <button id="hetk-open-setup" class="hetk-auth-secondary" type="button"><i class="fas fa-user-shield"></i> Birinchi Bosh adminni yaratish</button>
              <div class="hetk-auth-hint">Bu tugma bazada hali foydalanuvchi bo‘lmagandagina ko‘rinadi.</div>
            </div>
          </section>

          <section class="hetk-auth-setup">
            <button id="hetk-setup-back" class="hetk-auth-back" type="button"><i class="fas fa-arrow-left"></i> Kirishga qaytish</button>
            <h2 class="hetk-auth-title">Bosh administrator</h2>
            <p class="hetk-auth-subtitle">Bu tizimdagi birinchi va eng yuqori darajadagi foydalanuvchi bo‘ladi.</p>
            <div class="hetk-auth-field"><label>F.I.Sh</label><input class="hetk-auth-input" id="hetk-setup-name" placeholder="To‘liq ism-sharif"></div>
            <div class="hetk-auth-field"><label>Login</label><input class="hetk-auth-input" id="hetk-setup-login" autocomplete="username" placeholder="Masalan: admin"></div>
            <div class="hetk-auth-field"><label>Jinsi</label><select class="hetk-auth-input" id="hetk-setup-gender"><option value="male">Erkak</option><option value="female">Ayol</option></select></div>
            <div class="hetk-auth-field"><label>Parol</label><div class="hetk-auth-input-wrap"><input class="hetk-auth-input" id="hetk-setup-password" type="password" autocomplete="new-password" placeholder="Kamida 6 ta belgi"><button class="hetk-auth-pass-toggle" type="button" data-toggle-password="hetk-setup-password"><i class="fas fa-eye"></i></button></div></div>
            <div class="hetk-auth-field"><label>Parolni takrorlang</label><div class="hetk-auth-input-wrap"><input class="hetk-auth-input" id="hetk-setup-password2" type="password" autocomplete="new-password" placeholder="Parolni qayta kiriting"><button class="hetk-auth-pass-toggle" type="button" data-toggle-password="hetk-setup-password2"><i class="fas fa-eye"></i></button></div></div>
            <button id="hetk-create-first-admin" class="hetk-auth-primary" type="button">Bosh adminni yaratish</button>
          </section>
        </div>
      </div>`;
    document.body.appendChild(wrap);
  }

  function setOverlayVisible(visible){
    const overlay = byId('hetk-auth-overlay');
    if(!overlay) return;
    overlay.hidden = !visible;
    document.body.style.overflow = visible ? 'hidden' : '';
  }

  function setBootLoaderVisible(visible, text){
    const loader=byId('app-loader');
    if(!loader)return;
    loader.style.display=visible?'flex':'none';
    const label=loader.querySelector('p');
    if(label&&text)label.textContent=text;
  }

  function closeTemporaryPasswordGate(){
    const gate=byId('hetk-temporary-password-gate');
    if(gate)gate.remove();
  }

  function requireNewPassword(user,account){
    return new Promise((resolve,reject)=>{
      closeTemporaryPasswordGate();
      setBootLoaderVisible(false);
      const expiresAt=Number(account.temporaryPasswordExpiresAt||0);
      const wrap=document.createElement('div');
      wrap.id='hetk-temporary-password-gate';
      wrap.className='hetk-temp-password-overlay';
      wrap.innerHTML=`<div class="hetk-temp-password-card"><div class="hetk-temp-password-icon"><i class="fas fa-key"></i></div><h2>Yangi parol yarating</h2><p>Siz vaqtinchalik parol bilan kirdingiz. Davom etish uchun yangi doimiy parol belgilang.</p><div class="hetk-temp-password-expiry"><i class="fas fa-clock"></i> Vaqtinchalik parol: ${expiresAt?new Date(expiresAt).toLocaleString('uz-UZ'):'24 soat'}gacha</div><label>Yangi parol<input id="hetk-temp-new-password" type="password" autocomplete="new-password" placeholder="Kamida 6 ta belgi"></label><label>Yangi parolni takrorlang<input id="hetk-temp-new-password2" type="password" autocomplete="new-password"></label><div id="hetk-temp-password-error" class="hetk-temp-password-error"></div><button id="hetk-temp-password-save" type="button"><i class="fas fa-lock"></i> Yangi parolni saqlash</button><button id="hetk-temp-password-logout" class="light" type="button">Tizimdan chiqish</button></div>`;
      document.body.appendChild(wrap);
      const save=byId('hetk-temp-password-save'),error=byId('hetk-temp-password-error');
      save.onclick=async()=>{
        const first=String(byId('hetk-temp-new-password').value||''),second=String(byId('hetk-temp-new-password2').value||'');
        error.textContent='';
        if(first.length<6){error.textContent='Yangi parol kamida 6 ta belgidan iborat bo‘lsin.';return;}
        if(first!==second){error.textContent='Yangi parollar bir xil emas.';return;}
        save.disabled=true;save.innerHTML='<i class="fas fa-circle-notch fa-spin"></i> Saqlanmoqda...';
        try{
          await user.updatePassword(first);
          const now=Date.now();
          await databaseRef.ref('users/'+user.uid).update({
            temporaryPasswordRequired:false,
            temporaryPasswordCompletedAt:now,
            temporaryPasswordExpiresAt:null,
            temporaryPasswordIssuedAt:null,
            temporaryPasswordIssuedBy:null,
            temporaryPasswordIssuedByName:null,
            updatedAt:now
          });
          closeTemporaryPasswordGate();
          setBootLoaderVisible(true,'Ilova yuklanmoqda...');
          resolve(Object.assign({},account,{temporaryPasswordRequired:false,temporaryPasswordCompletedAt:now,temporaryPasswordExpiresAt:null,temporaryPasswordIssuedAt:null}));
        }catch(e){
          error.textContent=friendlyAuthError(e);
          save.disabled=false;save.innerHTML='<i class="fas fa-lock"></i> Yangi parolni saqlash';
        }
      };
      byId('hetk-temp-password-logout').onclick=async()=>{closeTemporaryPasswordGate();try{await signOutWithPushCleanup();}catch(error){alert(error&&error.message||'Chiqishda xato');return;}reject(Object.assign(new Error('Tizimdan chiqildi.'),{handled:true}));};
    });
  }

  async function enforceTemporaryPassword(user,account){
    if(!account||account.temporaryPasswordRequired!==true)return account;
    const now=Date.now(),expiresAt=Number(account.temporaryPasswordExpiresAt||0),issuedAt=Number(account.temporaryPasswordIssuedAt||0);
    let authAt=0;
    try{const result=await user.getIdTokenResult();authAt=Number(result&&result.claims&&result.claims.auth_time||0)*1000;}catch(_e){}
    if(issuedAt&&authAt&&authAt+5000<issuedAt){
      await signOutWithPushCleanup({force:true});
      setBootLoaderVisible(false);setOverlayVisible(true);
      setMessage('error','Parolingiz administrator tomonidan yangilangan. Yangi vaqtinchalik parol bilan kiring.');
      throw Object.assign(new Error('Yangi vaqtinchalik parol bilan kirish talab qilinadi.'),{handled:true});
    }
    if(expiresAt&&now>expiresAt){
      await signOutWithPushCleanup({force:true});
      setBootLoaderVisible(false);setOverlayVisible(true);
      setMessage('error','Vaqtinchalik parolning 24 soatlik muddati tugagan. Bosh administratorga murojaat qiling.');
      throw Object.assign(new Error('Vaqtinchalik parol muddati tugagan.'),{handled:true});
    }
    return await requireNewPassword(user,account);
  }

  async function checkUsersExist(){
    try{
      const snap = await databaseRef.ref('users').once('value');
      usersExist = snap.exists();
    }catch(e){
      usersExist = true;
    }
    const area = byId('hetk-first-admin-area');
    if(area) area.hidden = usersExist;
  }

  function bindPasswordToggles(){
    document.querySelectorAll('[data-toggle-password]').forEach(btn => {
      if(btn.dataset.bound === '1') return;
      btn.dataset.bound = '1';
      btn.addEventListener('click', function(){
        const input = byId(btn.dataset.togglePassword);
        if(!input) return;
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        btn.innerHTML = show ? '<i class="fas fa-eye-slash"></i>' : '<i class="fas fa-eye"></i>';
      });
    });
  }

  function bindAuthUI(){
    const loginBtn = byId('hetk-login-btn');
    const loginInput = byId('hetk-login');
    const passwordInput = byId('hetk-password');
    const openSetup = byId('hetk-open-setup');
    const setupBack = byId('hetk-setup-back');
    const createBtn = byId('hetk-create-first-admin');
    const card = byId('hetk-auth-card');

    loginBtn.addEventListener('click', doLogin);
    passwordInput.addEventListener('keydown', e => { if(e.key === 'Enter') doLogin(); });
    loginInput.addEventListener('keydown', e => { if(e.key === 'Enter') passwordInput.focus(); });

    openSetup.addEventListener('click', () => {
      clearMessage();
      card.classList.add('setup-mode');
      setTimeout(() => byId('hetk-setup-name').focus(), 50);
    });
    setupBack.addEventListener('click', () => {
      clearMessage();
      card.classList.remove('setup-mode');
    });
    createBtn.addEventListener('click', createFirstAdmin);
    bindPasswordToggles();
  }

  async function doLogin(){
    clearMessage();
    const login = normalizeLogin(byId('hetk-login').value);
    const password = byId('hetk-password').value;
    const btn = byId('hetk-login-btn');
    if(!login) return setMessage('error','Loginni kiriting.');
    if(!password) return setMessage('error','Parolni kiriting.');
    setBusy(btn,true,'Kirilmoqda...');
    try{
      const authEmail = await resolveAuthEmail(login);
      await auth.signInWithEmailAndPassword(authEmail, password);
    }catch(e){
      setMessage('error',friendlyAuthError(e));
    }finally{
      setBusy(btn,false);
    }
  }

  async function createFirstAdmin(){
    clearMessage();
    if(usersExist) return setMessage('error','Bosh administrator avval yaratilgan.');
    const fullName = String(byId('hetk-setup-name').value || '').trim();
    const login = normalizeLogin(byId('hetk-setup-login').value);
    const gender = normalizeGender(byId('hetk-setup-gender') && byId('hetk-setup-gender').value);
    const pass1 = byId('hetk-setup-password').value;
    const pass2 = byId('hetk-setup-password2').value;
    const btn = byId('hetk-create-first-admin');
    if(fullName.length < 3) return setMessage('error','F.I.Sh ni to‘liq kiriting.');
    if(login.length < 3) return setMessage('error','Login kamida 3 ta belgidan iborat bo‘lsin.');
    if(pass1.length < 6) return setMessage('error','Parol kamida 6 ta belgidan iborat bo‘lsin.');
    if(pass1 !== pass2) return setMessage('error','Parollar bir xil emas.');
    setBusy(btn,true,'Yaratilmoqda...');
    creatingFirstAdmin = true;
    try{
      const usersSnap = await databaseRef.ref('users').once('value');
      if(usersSnap.exists()){
        usersExist = true;
        throw new Error('Bosh administrator avval yaratilgan.');
      }
      if(await loginAlreadyExists(login,'')) throw new Error('Bu login avval yaratilgan.');
      const internalEmail = makeInternalAuthEmail();
      const cred = await auth.createUserWithEmailAndPassword(internalEmail, pass1);
      const uid = cred.user.uid;
      const now = Date.now();
      const account = {
        uid,
        login,
        authEmail: internalEmail,
        fullName,
        role: 'super_admin',
        roleLabel: ROLE_DEFS.super_admin.label,
        level: ROLE_DEFS.super_admin.level,
        region: "O'zbekiston",
        phone: '',
        gender,
        active: true,
        rootAccess: true,
        folders: {},
        createdBy: uid,
        createdAt: now,
        updatedAt: now,
        lastLoginAt: now,
        photoData: null,
        safety: defaultSafetyRecord(),
        disciplinaryActions: {},
        permissions: defaultPermissionsForRole('super_admin')
      };
      const firstUpdates = {};
      firstUpdates['users/' + uid] = account;
      firstUpdates['loginIndex/' + loginIndexKey(login)] = {uid,login,authEmail:internalEmail,active:true,updatedAt:now};
      await databaseRef.ref().update(firstUpdates);
      Object.assign(account,await safeSyncEmployeeTelegram(uid,account,{replaceDefaultPhoto:true,showError:true}));
      await cred.user.updateProfile({displayName: fullName});
      usersExist = true;
      currentAccount = account;
      populateProfile(account);
      window.HETKAuth.currentUser = account;
      await startUserNotifications(uid);
      startNotificationSettings(uid);
      setOverlayVisible(false);
      document.dispatchEvent(new CustomEvent('hetk-auth-ready',{detail:{user:account}}));
      setMessage('success','Bosh administrator yaratildi. Tizimga kirildi.');
    }catch(e){
      setMessage('error',friendlyAuthError(e));
    }finally{
      creatingFirstAdmin = false;
      setBusy(btn,false);
    }
  }

  async function loadAccount(user){
    const snap = await databaseRef.ref('users/' + user.uid).once('value');
    if(!snap.exists()) return null;
    return Object.assign({uid:user.uid}, snap.val() || {});
  }

  // Older public permits and some training records only contain the displayed title.
  const legacyTitles = new Map(Object.entries({
    "TChB haydovchisi": "tchb_driver",
    "TChB elektromontyor": "tchb_electrician",
    "Hududiy filial elektr energiyasi oqimlari hisobi va elektr energiyasi yo‘qotishlari bo‘yicha direktor o‘rinbosari": "regional_energy_flow_deputy",
    "Hududiy filial MMQ va XTX xizmati boshlig‘i": "regional_tb_chief",
    "MMQ va XTX “Ekspluatatsiya” muhandisi": "regional_tb_operations_engineer",
    "MMQ va XT muhandisi": "regional_tb_engineer",
    "MMQ va XTX “Yong‘in xavfsizligi” muhandisi": "regional_fire_safety_engineer",
    "MMQXT va E muhandisi (tuman)": "tb_engineer",
    "MMQXT va E muhandisi (respublika)": "republic_tb_engineer",
    "D va SHXK muhandisi": "contract_service_engineer",
    "Ijro intizomi inspektori": "execution_discipline_inspector",
    "Elektroenergiya oqimlarini nazorat qilish va hisobga olish bo‘yicha muhandis": "energy_flow_control_engineer",
    "PTO muhandis": "pto_engineer",
    "Usta / Master": "master",
    "Elektromontyor": "electrician",
    "Navbatchi elektromontyor": "duty_electrician",
    "TChB haydovchi": "tchb_driver",
    "TChB elektromontyori": "tchb_electrician",
    "TChB elektromontyor-haydovchi": "tchb_driver"
}).map(([label,key])=>[label.toLowerCase(),key]));

  const aliasesByRole=new Map();
  for(const [title,key] of legacyTitles) aliasesByRole.set(key,(aliasesByRole.get(key)||'')+' '+title);
  function roleSearchAliases(user){
    return (user.roleLabel||'')+(aliasesByRole.get(user.role)||'');
  }

  function currentTitle(text){
    if(typeof text!=='string') return '';
    if(Object.prototype.hasOwnProperty.call(ROLE_DEFS,text)) return ROLE_DEFS[text].label;
    const key=legacyTitles.get(text.trim().toLowerCase());
    if(key) return ROLE_DEFS[key].label;
    const zone=text.match(/^(.+) (Masteri|Elektromontyori)$/);
    if(zone && !Object.values(ROLE_DEFS).some(def=>def.label===text)){
      return zone[1]+' · '+ROLE_DEFS[zone[2]==='Masteri'?'master':'electrician'].label;
    }
    return text;
  }

  function getRoleLabel(account){
    if(!account) return 'Hodim';
    const key=account.role;
    const def=Object.prototype.hasOwnProperty.call(ROLE_DEFS,key) && ROLE_DEFS[key];
    if(!def || def.hidden) return currentTitle(account.roleLabel) || (def && def.label) || key || 'Hodim';
    if((key==='master'||key==='electrician') && account.workZoneName)
      return account.workZoneName+' · '+def.label;
    return def.label;
  }

  const SAFETY_GROUPS = ['I','II','III','IV','V'];
  const SAFETY_GRADES = ['Qoniqarli','Yaxshi','A’lo','Qoniqarsiz'];
  const SPECIAL_WORK_DECISIONS = [
    'Yuqorida ishlash huquqi',
    'Payvandlash',
    'Yuqori kuchlanish ostida',
    'Bosim ostida ishlaydigan idishlarga xizmat ko‘rsatish',
    '-'
  ];
  const SAFETY_EXAM_SUBJECTS = {
    exam1:['XT va reanimatsiya usullari','Xavfsizlik texnikasi qoidalari'],
    exam2:['Elektr qurilmalariga xizmat ko‘rsatish','Yong‘in xavfsizligi qoidalari']
  };
  const ONE_DAY_MS = 24 * 60 * 60 * 1000;
  const DISCIPLINE_LIFETIME_MS = 365 * ONE_DAY_MS;
  const SAFETY_NOTICE_LIFETIME_MS = 180 * ONE_DAY_MS;
  let publicPermitMode = false;

  function defaultSafetyExam(){
    return {examDate:'',grade:'',nextExamDate:''};
  }

  function defaultExtraordinaryExam(){
    return {status:'none',scope:'both',assignedDate:'',decisionNo:'',note:'',resultDate:'',dueDate:''};
  }

  function defaultSafetyRecord(){
    return {
      group:'I',certificateNo:'',examDate:'',validUntil:'',
      exam1:defaultSafetyExam(),exam2:defaultSafetyExam(),extraordinaryExam:defaultExtraordinaryExam(),specialWorks:{},history:{},
      publicCode:'',publicEnabled:false,publicIssuedAt:0,publicIssuedBy:'',
      notes:'',updatedAt:0,updatedBy:'',updatedByName:'',updatedByRole:''
    };
  }

  function normalizeSafetyExam(value, legacyDate, legacyUntil){
    const raw=value && typeof value==='object' ? value : {};
    return {
      newPosition:raw.newPosition===true,
      examDate:String(raw.examDate || legacyDate || ''),
      grade:String(raw.grade || ''),
      nextExamDate:String(raw.nextExamDate || raw.validUntil || legacyUntil || '')
    };
  }

  function safetyRecord(account){
    const stored=(account && account.safety) || {};
    const rec=Object.assign(defaultSafetyRecord(),stored);
    rec.exam1=normalizeSafetyExam(stored.exam1,stored.examDate,stored.validUntil);
    rec.exam2=normalizeSafetyExam(stored.exam2,'','');
    rec.extraordinaryExam=Object.assign(defaultExtraordinaryExam(),stored.extraordinaryExam||{});
    rec.specialWorks=stored.specialWorks && typeof stored.specialWorks==='object' ? stored.specialWorks : {};
    rec.history=stored.history && typeof stored.history==='object' ? stored.history : {};
    rec.publicEnabled=stored.publicEnabled===true;
    return rec;
  }

  function specialWorksList(record){
    const raw=(record && record.specialWorks) || {};
    return Object.keys(raw).map(id=>Object.assign({id},raw[id] || {})).filter(item=>item.decision).sort((a,b)=>Number(b.updatedAt||0)-Number(a.updatedAt||0));
  }

  function parseDateEnd(value){
    if(!value) return 0;
    if(typeof value === 'number') return value;
    const raw=String(value).trim();
    if(!raw) return 0;
    const t=Date.parse(raw.length<=10 ? raw+'T23:59:59' : raw);
    return Number.isFinite(t) ? t : 0;
  }

  function parseDateStart(value){
    if(!value) return 0;
    if(typeof value === 'number') return value;
    const raw=String(value).trim();
    const t=Date.parse(raw.length<=10 ? raw+'T00:00:00' : raw);
    return Number.isFinite(t) ? t : 0;
  }

  function safetyExamExpired(exam){
    const until=parseDateEnd(exam && exam.nextExamDate);
    return !!(until && until < Date.now());
  }

  function isoDateLocal(date){
    const year=date.getFullYear(),month=String(date.getMonth()+1).padStart(2,'0'),day=String(date.getDate()).padStart(2,'0');
    return year+'-'+month+'-'+day;
  }

  function addOneCalendarMonth(value){
    const start=parseDateStart(value); if(!start) return '';
    const date=new Date(start),day=date.getDate();
    date.setDate(1);date.setMonth(date.getMonth()+1);
    const lastDay=new Date(date.getFullYear(),date.getMonth()+1,0).getDate();
    date.setDate(Math.min(day,lastDay));
    return isoDateLocal(date);
  }

  function isUnsatisfactory(exam){return String((exam&&exam.grade)||'')==='Qoniqarsiz';}

  function extraordinaryActive(extra){return extra && ['assigned','unsatisfactory'].includes(String(extra.status||''));}

  function extraordinaryState(extra){
    if(!extraordinaryActive(extra)) return {kind:extra&&extra.status==='satisfactory'?'ok':'none',text:extra&&extra.status==='satisfactory'?'Topshirilgan':'Belgilanmagan',until:0};
    const until=parseDateEnd(extra.dueDate);
    if(until && until<Date.now()) return {kind:'expired',text:'Navbatdan tashqari imtihon muddati tugagan',until,days:0};
    const days=until?Math.max(0,Math.floor((until-Date.now())/ONE_DAY_MS)):null;
    return {kind:'warn',text:extra.status==='unsatisfactory'?'Qayta topshirish uchun 1 oy':'1 oy ichida topshirish',until,days};
  }

  function pendingPosition(exam){
    return exam?.newPosition===true || (!!exam?.nextExamDate && (!exam.examDate || !exam.grade || parseDateStart(exam.examDate)>Date.now()));
  }
  function newPositionState(exams){
    const pending=exams.filter(pendingPosition);
    const until=Math.min(...pending.map(e=>parseDateEnd(e.nextExamDate)));
    const late=until<=Date.now();
    return {kind:late?'expired':'newPosition',text:late?'Yangi lavozim · muddati o‘tgan':'Yangi lavozim',days:Math.max(0,Math.floor((until-Date.now())/ONE_DAY_MS)),until,hours:0,percent:0,expiredExams:late?exams.map((e,i)=>pendingPosition(e)&&parseDateEnd(e.nextExamDate)<=Date.now()?i+1:0).filter(Boolean):[]};
  }
  function safetyExamState(exam){
    if(pendingPosition(exam))return newPositionState([exam]);
    const until=parseDateEnd(exam && exam.nextExamDate);
    if(isUnsatisfactory(exam)){
      if(until && until<Date.now()) return {kind:'expired',text:'Qayta topshirish muddati tugagan',until,days:0};
      return {kind:'warn',text:'Qayta topshirish uchun 1 oy',until,days:until?Math.max(0,Math.floor((until-Date.now())/ONE_DAY_MS)):null};
    }
    if(!until) return {kind:'none',text:'Muddat kiritilmagan',until:0};
    const left=until-Date.now();
    if(left<=0) return {kind:'expired',text:'Muddati tugagan',until};
    const days=Math.floor(left/ONE_DAY_MS);
    let kind='ok';
    if(days<=10) kind='danger'; else if(days<=30) kind='warn';
    return {kind,text:'Amal qiladi',until,days};
  }

  function effectiveSafetyGroup(account){
    const rec=safetyRecord(account);
    if([rec.exam1,rec.exam2].some(pendingPosition))return 'I';
    if(isUnsatisfactory(rec.exam1) || isUnsatisfactory(rec.exam2)) return 'I';
    const extra=extraordinaryState(rec.extraordinaryExam);
    if(rec.extraordinaryExam.status==='unsatisfactory' || extra.kind==='expired') return 'I';
    if(safetyExamExpired(rec.exam1) || safetyExamExpired(rec.exam2)) return 'I';
    return SAFETY_GROUPS.includes(String(rec.group||'').toUpperCase()) ? String(rec.group).toUpperCase() : 'I';
  }

  function permitState(account){
    if(account && PERMIT_EXEMPT_ROLES.has(account.role)) return {kind:'exempt',days:null,text:'Imtihon talab qilinmaydi',expiredExams:[]};
    const rec=safetyRecord(account);
    const exams=[rec.exam1,rec.exam2];
    const failed=exams.map((exam,index)=>isUnsatisfactory(exam)?{exam,index:index+1,until:parseDateEnd(exam.nextExamDate)}:null).filter(Boolean);
    const failedExpired=failed.filter(item=>item.until && item.until<Date.now());
    if(failedExpired.length) return {kind:'expired',days:0,hours:0,text:'Qayta topshirish muddati tugagan',percent:0,until:failedExpired[0].until,expiredExams:failedExpired.map(x=>x.index)};
    if(failed.length){
      const nearest=failed.slice().sort((a,b)=>(a.until||Infinity)-(b.until||Infinity))[0];
      const days=nearest.until?Math.max(0,Math.floor((nearest.until-Date.now())/ONE_DAY_MS)):null;
      return {kind:'warn',days,hours:0,text:(failed.length===2?'Ikkala imtihon':' '+nearest.index+'-imtihon')+' qayta topshiriladi',percent:days===null?0:Math.max(0,Math.min(100,Math.round(days/31*100))),until:nearest.until||0,expiredExams:[]};
    }
    const extraState=extraordinaryState(rec.extraordinaryExam);
    if(extraordinaryActive(rec.extraordinaryExam)) return {kind:extraState.kind,days:extraState.days,hours:0,text:extraState.text,percent:extraState.days===null?0:Math.max(0,Math.min(100,Math.round(extraState.days/31*100))),until:extraState.until||0,expiredExams:[]};
    const expired=exams.map((exam,index)=>safetyExamExpired(exam)?index+1:0).filter(Boolean);
    if(expired.length){
      const text=expired.length===2 ? 'Ikkala imtihon muddati tugagan' : expired[0]+'-imtihon muddati tugagan';
      return {kind:'expired',days:0,hours:0,text,percent:0,until:0,expiredExams:expired};
    }
    if(exams.some(pendingPosition))return newPositionState(exams);
    const dated=exams.map(exam=>({exam,until:parseDateEnd(exam.nextExamDate)})).filter(item=>item.until).sort((a,b)=>a.until-b.until);
    if(!dated.length) return {kind:'none',days:null,hours:null,text:'Imtihon muddatlari kiritilmagan',percent:0,until:0,expiredExams:[]};
    const nearest=dated[0];
    const until=nearest.until;
    const start=parseDateStart(nearest.exam.examDate) || (until ? until - 365*ONE_DAY_MS : 0);
    const left=until-Date.now();
    const days=Math.floor(left/ONE_DAY_MS);
    const hours=Math.floor((left%ONE_DAY_MS)/(60*60*1000));
    const total=Math.max(ONE_DAY_MS,until-start);
    const percent=Math.max(0,Math.min(100,Math.round((left/total)*100)));
    let kind='ok';
    if(days<=10) kind='danger'; else if(days<=30) kind='warn';
    return {kind,days,hours,text:days+' kun '+hours+' soat qoldi',percent,until,expiredExams:[]};
  }

  function formatDateOnly(value){
    const t=parseDateStart(value);
    if(!t) return '—';
    return new Date(t).toLocaleDateString('uz-UZ');
  }

  function isSafetyOfficer(account){
    const role=(account||currentAccount||{}).role;
    return ['super_admin','tb_engineer','regional_tb_chief','regional_tb_operations_engineer','regional_tb_engineer','regional_fire_safety_engineer','republic_tb_engineer'].includes(role);
  }

  function isDistrictSafetyOfficer(account){return !!account && account.role==='tb_engineer';}
  function isRegionalSafetyOfficer(account){return !!account && ['regional_tb_chief','regional_tb_operations_engineer','regional_tb_engineer','regional_fire_safety_engineer'].includes(account.role);}
  function isRegionalSafetyChief(account){return !!account && account.role==='regional_tb_chief';}
  function isRepublicSafetyOfficer(account){return !!account && account.role==='republic_tb_engineer';}

  function isDistrictPermitCategory(target){
    if(!target) return false;
    if(['electrician','duty_electrician','driver','tchb_driver','tractor_operator','askue_group_electrician'].includes(target.role)) return true;
    if(specialistTitles[target.role]) return specialistTitles[target.role][0]==='district' || (optionalZoneRoles.has(target.role) && !!districtOrCityFolderId(teamUserPlacementFolder(target)));
    const text=(String(target.roleLabel||'')+' '+String(getRoleLabel(target)||'')).toLowerCase();
    return text.includes('shofyor') || text.includes('shofyor') || text.includes('haydovchi');
  }

  function canEditSafetyPermit(target){
    if(!currentAccount || !target || target.uid===currentAccount.uid) return false;
    if(PERMIT_EXEMPT_ROLES.has(target.role)) return false;
    if(!isTargetWithinScope(target)) return false;
    if(currentAccount.role==='super_admin') return true;
    if(isRepublicSafetyOfficer(currentAccount)) return target.role!=='super_admin' && target.role!=='republic_tb_engineer';
    if(currentAccount.role==='regional_chief_engineer') return ['regional_tb_operations_engineer','regional_tb_engineer','regional_fire_safety_engineer'].includes(target.role);
    if(isRegionalSafetyOfficer(currentAccount)){
      // TChB elektromontyor ruxsatnomasini viloyat TB hodimi,
      // haydovchinikini esa tuman va viloyat TB hodimlari yuritadi.
      // Viloyat MMQ/XT (TB) xodimlari o'z hududidagi tuman/shahar
      // boshlig'i va bosh muhandisining guvohnomasini tahrirlay oladi.
      const regionalEditableDistrictManager=['district_director','district_chief_engineer'].includes(target.role);
      const protectedManager=TERRITORIAL_MANAGER_ROLES.has(target.role) && !regionalEditableDistrictManager;
      if(isRegionalSafetyChief(currentAccount)) return target.role!=='super_admin' && target.role!=='republic_tb_engineer' && !protectedManager && !MANAGEMENT_ROLES.has(target.role) && target.role!=='regional_tb_chief';
      return target.role!=='super_admin' && target.role!=='republic_tb_engineer' && !protectedManager && !MANAGEMENT_ROLES.has(target.role) && !['regional_tb_chief','regional_tb_operations_engineer','regional_tb_engineer','regional_fire_safety_engineer'].includes(target.role);
    }
    if(isDistrictSafetyOfficer(currentAccount)) return isDistrictPermitCategory(target);
    return false;
  }

  function canManageDiscipline(target){
    if(!currentAccount || !target || target.uid===currentAccount.uid) return false;
    if(!isSafetyOfficer(currentAccount)) return false;
    if(!isTargetWithinScope(target)) return false;
    if(isDistrictSafetyOfficer(currentAccount) && (isRegionalSafetyOfficer(target) || target.role==='republic_tb_engineer')) return false;
    if(isRegionalSafetyOfficer(currentAccount) && target.role==='republic_tb_engineer') return false;
    return target.role!=='super_admin';
  }

  function activeDisciplinaryActions(account){
    const raw=(account && account.disciplinaryActions) || {};
    const now=Date.now();
    return Object.keys(raw).map(id=>Object.assign({id},raw[id]||{})).filter(x=>x && x.expiresAt && Number(x.expiresAt)>now).sort((a,b)=>Number(b.issuedAt||0)-Number(a.issuedAt||0));
  }

  function disciplineCountdown(action){
    const left=Math.max(0,Number(action.expiresAt||0)-Date.now());
    const days=Math.floor(left/ONE_DAY_MS);
    const hours=Math.floor((left%ONE_DAY_MS)/(60*60*1000));
    return days+' kun '+hours+' soat qoldi';
  }

  function safetyExamCardHtml(exam,index){
    const state=safetyExamState(exam);
    const subjects=SAFETY_EXAM_SUBJECTS['exam'+index];
    return `<article class="hetk-safety-exam-card ${state.kind}">
      <div class="hetk-safety-exam-head"><b>${index}-imtihon</b><span class="${state.kind}">${escapeHtml(state.text)}</span></div>
      <div class="hetk-safety-exam-date"><i class="far fa-calendar-alt"></i><span>Imtihon vaqti</span><b>${escapeHtml(formatDateOnly(exam.examDate))}</b></div>
      <ul>${subjects.map(subject=>`<li><i class="fas fa-book-open"></i>${escapeHtml(subject)}</li>`).join('')}</ul>
      <div class="hetk-safety-exam-result"><span><i class="fas fa-star"></i> Baho</span><b>${escapeHtml(exam.grade||'—')}</b></div>
      <div class="hetk-safety-exam-result"><span><i class="far fa-clock"></i> Keyingi imtihon</span><b>${escapeHtml(formatDateOnly(exam.nextExamDate))}</b></div>
    </article>`;
  }

  function safetySpecialWorksHtml(record){
    const items=specialWorksList(record);
    return `<div class="hetk-special-card">
      <div class="hetk-special-title">Maxsus ishlarni bajarishga beriladigan huquqlar bo‘yicha bilimlar sinovi</div>
      <div class="hetk-special-table-wrap"><table><thead><tr><th>Qoida nomi</th><th>Komissiya qarori</th><th>Kiritgan</th></tr></thead><tbody>${items.length?items.map(item=>`<tr><td>Maxsus ishlarga</td><td><b>${escapeHtml(item.decision||'-')}</b></td><td>${escapeHtml(item.updatedByName||'—')}</td></tr>`).join(''):'<tr><td colspan="3" class="hetk-special-empty">Maxsus ishlar bo‘yicha ruxsat kiritilmagan.</td></tr>'}</tbody></table></div>
    </div>`;
  }

  function extraordinaryScopeLabel(scope){return scope==='exam1'?'1-imtihon':scope==='exam2'?'2-imtihon':'Ikkala imtihon';}

  function extraordinaryExamHtml(extra){
    extra=Object.assign(defaultExtraordinaryExam(),extra||{});
    if(extra.status==='none') return '';
    const state=extraordinaryState(extra);
    const status=extra.status==='assigned'?'Belgilangan':extra.status==='unsatisfactory'?'Qoniqarsiz — qayta topshiradi':'Qoniqarli — yopilgan';
    return `<article class="hetk-extraordinary-card ${state.kind}"><div class="hetk-extraordinary-head"><div><i class="fas fa-gavel"></i><b>Navbatdan tashqari imtihon</b></div><span>${escapeHtml(status)}</span></div><div class="hetk-extraordinary-grid"><div><small>Qamrovi</small><b>${escapeHtml(extraordinaryScopeLabel(extra.scope))}</b></div><div><small>Qaror raqami</small><b>${escapeHtml(extra.decisionNo||'—')}</b></div><div><small>Belgilangan sana</small><b>${escapeHtml(formatDateOnly(extra.assignedDate))}</b></div><div><small>Oxirgi muddat</small><b>${escapeHtml(formatDateOnly(extra.dueDate))}</b></div></div>${extra.note?`<p>${escapeHtml(extra.note)}</p>`:''}</article>`;
  }

  function safetyPermitHtml(account, opts){
    opts=opts||{};
    if(account && PERMIT_EXEMPT_ROLES.has(account.role)) return '';
    const rec=safetyRecord(account);
    const state=permitState(account);
    const group=effectiveSafetyGroup(account);
    const canEdit=!!opts.canEdit;
    const qrReady=![rec.exam1,rec.exam2].some(pendingPosition) && rec.publicEnabled && rec.publicCode;
    const qrAction=[rec.exam1,rec.exam2].some(pendingPosition)?'<span class="hetk-safety-qr-state">QR faol emas</span>':qrReady
      ? `<button type="button" class="hetk-safety-qr-btn" data-safety-qr="${escapeAttr(account.uid||'')}"><i class="fas fa-qrcode"></i> QR kod</button>`
      : canEdit
        ? `<button type="button" class="hetk-safety-qr-btn pending" data-safety-edit="${escapeAttr(account.uid||'')}"><i class="fas fa-qrcode"></i> QR yaratish</button>`
        : '<span class="hetk-safety-qr-state"><i class="fas fa-qrcode"></i> QR yaratilmagan</span>';
    const titleActions=`<div class="hetk-safety-title-actions">${qrAction}${canEdit?'<button type="button" class="hetk-safety-edit-btn" data-safety-edit="'+escapeAttr(account.uid||'')+'"><i class="fas fa-pen"></i> Tahrirlash</button>':''}</div>`;
    return `<section class="hetk-safety-card">
      <div class="hetk-safety-title"><div><i class="fas fa-id-badge"></i><span>RUXSATNOMA VA IMTIHONLAR</span></div>${titleActions}</div>
      <div class="hetk-safety-identity-row"><div><small>Guvohnoma №</small><b>${escapeHtml(rec.certificateNo||'—')}</b></div><div><small>Belgilangan XTB guruhi</small><b>${escapeHtml(rec.group||'I')} guruh</b></div><div><small>Amaldagi XTB guruhi</small><b class="${group!==(rec.group||'I')?'expired':''}">${escapeHtml(group)} guruh</b></div><div><small>Oxirgi tahrir</small><b>${escapeHtml(rec.updatedByName||'—')}</b></div></div>
      <div class="hetk-safety-main">
        <div class="hetk-safety-group ${group!==(rec.group||'I')?'expired':''}"><small>XTB guruhi</small><strong>${escapeHtml(group)}</strong><span>guruh</span></div>
        <div class="hetk-safety-expiry"><div class="hetk-safety-expiry-top"><span>Eng yaqin imtihon muddati</span><b class="${state.kind}">${escapeHtml(state.text)}</b></div><div class="hetk-safety-progress"><i class="${state.kind}" style="width:${state.percent}%"></i></div><small>${state.until ? 'Eng yaqin sana: '+escapeHtml(new Date(state.until).toLocaleDateString('uz-UZ')) : 'TB muhandisi ma’lumot kiritadi'}</small></div>
      </div>
      ${(group==='I' && group!==(rec.group||'I'))?'<div class="hetk-safety-expired-rule"><i class="fas fa-exclamation-triangle"></i> Imtihon qoniqarsiz yoki muddati tugaganligi sababli hodim avtomatik I guruhga tushirildi.</div>':''}
      <div class="hetk-safety-exams">${safetyExamCardHtml(rec.exam1,1)}${safetyExamCardHtml(rec.exam2,2)}</div>
      ${extraordinaryExamHtml(rec.extraordinaryExam)}
      ${safetySpecialWorksHtml(rec)}
      ${rec.notes?`<div class="hetk-safety-note">${escapeHtml(rec.notes)}</div>`:''}
    </section>`;
  }

  function disciplineHtml(account, opts){
    opts=opts||{};
    const actions=activeDisciplinaryActions(account);
    const canManage=!!opts.canManage;
    return `<section class="hetk-discipline-card">
      <div class="hetk-discipline-head"><div><i class="fas fa-exclamation-triangle"></i><span>Ogohlantirish va hayfsanlar</span></div>${canManage?'<button type="button" class="hetk-discipline-add" data-discipline-add="'+escapeAttr(account.uid||'')+'"><i class="fas fa-plus"></i> Berish</button>':''}</div>
      <div class="hetk-discipline-list">${actions.length?actions.map(a=>`<article class="hetk-discipline-item ${a.type==='reprimand'?'reprimand':'warning'}"><div class="hetk-discipline-item-main"><b>${a.type==='reprimand'?'Hayfsan':'Ogohlantirish'}</b><p>${escapeHtml(a.reason||'Sabab ko‘rsatilmagan')}</p><small>${new Date(Number(a.issuedAt||0)).toLocaleString('uz-UZ')} · ${escapeHtml(a.issuedByName||'TB muhandisi')}</small></div><div class="hetk-discipline-time"><span>${escapeHtml(disciplineCountdown(a))}</span>${canManage?`<button type="button" data-discipline-remove="${escapeAttr(account.uid||'')}" data-action-id="${escapeAttr(a.id)}" title="Olib tashlash"><i class="fas fa-times"></i></button>`:''}</div></article>`).join(''):'<div class="hetk-discipline-empty"><i class="fas fa-check-circle"></i> Faol ogohlantirish yoki hayfsan yo‘q.</div>'}</div>
    </section>`;
  }

  function renderProfileSafetySummary(account){
    const summary=document.querySelector('.hetk-profile-summary');
    const training=byId('profile-training');
    if(!summary || !training) return;
    let wrap=summary.querySelector('.hetk-profile-summary-actions');
    if(!wrap){
      wrap=document.createElement('div');wrap.className='hetk-profile-summary-actions';
      training.parentNode.insertBefore(wrap,training);wrap.appendChild(training);
    }
    let card=wrap.querySelector('.hetk-profile-safety-mini');
    if(account && PERMIT_EXEMPT_ROLES.has(account.role)){if(card)card.remove();return;}
    if(!card){card=document.createElement('div');card.className='hetk-profile-safety-mini';wrap.appendChild(card);}
    const st=permitState(account); const group=effectiveSafetyGroup(account);
    card.className='hetk-profile-safety-mini '+st.kind;
    card.innerHTML=`<div><i class="fas fa-shield-alt"></i><b>XTB · ${escapeHtml(group)} guruh</b></div><span>${escapeHtml(st.text)}</span><em><i style="width:${st.percent}%"></i></em>`;
  }

  function renderProfileSafetySections(account){
    return (account && PERMIT_EXEMPT_ROLES.has(account.role)) ? '' : safetyPermitHtml(account,{canEdit:false}) + disciplineHtml(account,{canManage:false});
  }

  function bindSafetyActions(root){
    const scope=root || document;
    scope.querySelectorAll('[data-safety-edit]').forEach(btn=>btn.addEventListener('click',()=>openSafetyPermitEditor(btn.dataset.safetyEdit)));
    scope.querySelectorAll('[data-safety-qr]').forEach(btn=>btn.addEventListener('click',()=>openSafetyQr(btn.dataset.safetyQr)));
    scope.querySelectorAll('[data-discipline-add]').forEach(btn=>btn.addEventListener('click',()=>openDisciplineEditor(btn.dataset.disciplineAdd)));
    scope.querySelectorAll('[data-discipline-remove]').forEach(btn=>btn.addEventListener('click',()=>removeDisciplinaryAction(btn.dataset.disciplineRemove,btn.dataset.actionId)));
  }

  function closeSafetyOverlay(){ const el=byId('hetk-safety-overlay'); if(el) el.remove(); }

  function safetyGradeOptions(selected){
    return '<option value="">Bahoni tanlang</option>'+SAFETY_GRADES.map(value=>`<option value="${escapeAttr(value)}" ${selected===value?'selected':''}>${escapeHtml(value)}</option>`).join('');
  }

  function specialDecisionOptions(selected){
    return SPECIAL_WORK_DECISIONS.map(value=>`<option value="${escapeAttr(value)}" ${selected===value?'selected':''}>${escapeHtml(value)}</option>`).join('');
  }

  function safetyExamEditorHtml(exam,index){
    const subjects=SAFETY_EXAM_SUBJECTS['exam'+index];
    return `<section class="hetk-safety-exam-editor"><h4><span>${index}</span>${index}-imtihon · Navbatdagi</h4><p>${subjects.map(escapeHtml).join(' · ')}</p><div class="hetk-safety-form-grid three"><label><span>Imtihon vaqti *</span><input id="hetk-safety-exam${index}-date" type="date" value="${escapeAttr(exam.examDate||'')}"></label><label><span>Baho *</span><select id="hetk-safety-exam${index}-grade">${safetyGradeOptions(exam.grade||'')}</select></label><label><span>Keyingi imtihon / qayta topshirish *</span><input id="hetk-safety-exam${index}-next" type="date" value="${escapeAttr(exam.nextExamDate||'')}" ${isUnsatisfactory(exam)?'readonly':''}><small id="hetk-safety-exam${index}-retry-help" class="hetk-retry-help ${isUnsatisfactory(exam)?'show':''}">Qoniqarsiz bahoda muddat avtomatik 1 oy va o‘zgartirilmaydi.</small></label></div></section>`;
  }

  function extraordinaryEditorHtml(extra){
    extra=Object.assign(defaultExtraordinaryExam(),extra||{});
    return `<section class="hetk-extraordinary-editor"><div class="hetk-special-editor-head"><div><h4><i class="fas fa-gavel"></i> Navbatdan tashqari imtihon</h4><p>Jazo yoki alohida qaror asosida 1-imtihon, 2-imtihon yoki ikkalasi belgilanadi.</p></div></div><div class="hetk-safety-form-grid three"><label><span>Holati</span><select id="hetk-extra-status"><option value="none" ${extra.status==='none'?'selected':''}>Belgilanmagan</option><option value="assigned" ${extra.status==='assigned'?'selected':''}>Belgilandi</option><option value="satisfactory" ${extra.status==='satisfactory'?'selected':''}>Qoniqarli topshirdi</option><option value="unsatisfactory" ${extra.status==='unsatisfactory'?'selected':''}>Qoniqarsiz</option></select></label><label><span>Qaysi imtihon *</span><select id="hetk-extra-scope"><option value="exam1" ${extra.scope==='exam1'?'selected':''}>1-imtihon</option><option value="exam2" ${extra.scope==='exam2'?'selected':''}>2-imtihon</option><option value="both" ${extra.scope==='both'?'selected':''}>Ikkala imtihon</option></select></label><label><span>Belgilangan sana *</span><input id="hetk-extra-assigned" type="date" value="${escapeAttr(extra.assignedDate||'')}"></label><label><span>Qaror raqami *</span><input id="hetk-extra-decision" value="${escapeAttr(extra.decisionNo||'')}" placeholder="Masalan: 25-01/26"></label><label><span>Natija sanasi</span><input id="hetk-extra-result" type="date" value="${escapeAttr(extra.resultDate||'')}"></label><label><span>Topshirish / qayta topshirish muddati</span><input id="hetk-extra-due" type="date" value="${escapeAttr(extra.dueDate||'')}" readonly></label></div><label class="hetk-safety-notes-label"><span>Qaror sababi va izoh *</span><textarea id="hetk-extra-note" rows="3" placeholder="Navbatdan tashqari imtihon sababi">${escapeHtml(extra.note||'')}</textarea></label></section>`;
  }

  function specialEditorRowHtml(item){
    const id=String(item.id || ('new_'+Date.now()+'_'+Math.random().toString(36).slice(2,7)));
    return `<div class="hetk-special-editor-row" data-special-row="${escapeAttr(id)}"><label><span>Qoida nomi</span><input value="Maxsus ishlarga" readonly></label><label class="decision"><span>Komissiya qarori</span><select data-special-decision>${specialDecisionOptions(item.decision||'-')}</select></label><button type="button" data-special-remove title="Qatorni olib tashlash"><i class="fas fa-trash-alt"></i></button></div>`;
  }

  function bindSpecialEditorRows(overlay){
    const list=overlay.querySelector('#hetk-special-editor-list');
    const add=overlay.querySelector('#hetk-special-add');
    const bindRemove=()=>list.querySelectorAll('[data-special-remove]').forEach(btn=>{if(btn.dataset.bound==='1') return;btn.dataset.bound='1';btn.addEventListener('click',()=>btn.closest('.hetk-special-editor-row').remove());});
    bindRemove();
    add.addEventListener('click',()=>{list.insertAdjacentHTML('beforeend',specialEditorRowHtml({decision:'-'}));bindRemove();const rows=list.querySelectorAll('.hetk-special-editor-row');const last=rows[rows.length-1];if(last) last.querySelector('[data-special-decision]').focus();});
  }

  function openSafetyPermitEditor(uid){
    const raw=teamUsersCache[uid]; if(!raw) return;
    const target=Object.assign({uid},raw); if(!canEditSafetyPermit(target)) return;
    closeSafetyOverlay();
    const rec=safetyRecord(target);
    const specialRows=specialWorksList(rec);
    const overlay=document.createElement('div'); overlay.dataset.transfer=target.transferId||'';overlay.id='hetk-safety-overlay'; overlay.className='hetk-safety-overlay';
    overlay.innerHTML=`<div class="hetk-safety-overlay-backdrop" data-close-safety></div><div class="hetk-safety-editor wide"><header><div><small>${escapeHtml(target.fullName||'Hodim')}</small><h3>BILIM SINOVI VA RUXSATNOMALAR</h3></div><button type="button" data-close-safety><i class="fas fa-times"></i></button></header><div class="hetk-safety-editor-body"><div id="hetk-safety-editor-msg" class="hetk-user-editor-message"></div><div class="hetk-safety-general"><div class="hetk-safety-form-grid"><label><span>Belgilangan XTB guruhi *</span><select id="hetk-safety-group">${SAFETY_GROUPS.map(g=>`<option value="${g}" ${String(rec.group||'I')===g?'selected':''}>${g} guruh</option>`).join('')}</select></label><label><span>Guvohnoma raqami</span><input id="hetk-safety-cert" value="${escapeAttr(rec.certificateNo||'')}" placeholder="Masalan: 125/26"></label></div></div>${safetyExamEditorHtml(rec.exam1,1)}${safetyExamEditorHtml(rec.exam2,2)}${extraordinaryEditorHtml(rec.extraordinaryExam)}<section class="hetk-special-editor"><div class="hetk-special-editor-head"><div><h4>Maxsus ishlar bo‘yicha bilimlar sinovi</h4><p>Qoida nomi: “Maxsus ishlarga”. Komissiya qarori ro‘yxatdan tanlanadi.</p></div><button type="button" id="hetk-special-add"><i class="fas fa-plus"></i> Yangi sinov</button></div><div id="hetk-special-editor-list">${specialRows.map(specialEditorRowHtml).join('')}</div></section><label class="hetk-safety-qr-toggle"><input id="hetk-safety-public" type="checkbox" ${rec.publicEnabled?'checked':''}><span><i class="fas fa-qrcode"></i><b>QR ruxsatnomani faollashtirish</b><small>QR ichida maxfiy login, telefon va parol bo‘lmaydi. Ma’lumot saytdan doim yangilanadi.</small></span></label><label class="hetk-safety-notes-label"><span>Izoh</span><textarea id="hetk-safety-notes" rows="3" placeholder="Sinov yoki ruxsatnoma bo‘yicha izoh">${escapeHtml(rec.notes||'')}</textarea></label></div><footer><button type="button" data-close-safety>Bekor qilish</button><button type="button" id="hetk-safety-save"><i class="fas fa-save"></i> Saqlash</button></footer></div>`;
    document.body.appendChild(overlay);
    overlay.querySelectorAll('[data-close-safety]').forEach(x=>x.addEventListener('click',closeSafetyOverlay));
    bindSpecialEditorRows(overlay);
    bindSafetyExamAutomation();
    bindExtraordinaryAutomation();
    byId('hetk-safety-save').addEventListener('click',()=>saveSafetyPermit(uid));
  }

  function readSafetyExamFromEditor(index){
    const exam={examDate:String(byId('hetk-safety-exam'+index+'-date').value||''),grade:String(byId('hetk-safety-exam'+index+'-grade').value||''),nextExamDate:String(byId('hetk-safety-exam'+index+'-next').value||'')};
    if(isUnsatisfactory(exam)) exam.nextExamDate=addOneCalendarMonth(exam.examDate);
    return exam;
  }

  function bindSafetyExamAutomation(){
    [1,2].forEach(index=>{
      const date=byId('hetk-safety-exam'+index+'-date'),grade=byId('hetk-safety-exam'+index+'-grade'),next=byId('hetk-safety-exam'+index+'-next'),help=byId('hetk-safety-exam'+index+'-retry-help');
      const sync=()=>{const failed=grade.value==='Qoniqarsiz';next.readOnly=failed;if(failed) next.value=addOneCalendarMonth(date.value);help.classList.toggle('show',failed);};
      date.addEventListener('change',sync);grade.addEventListener('change',sync);sync();
    });
  }

  function bindExtraordinaryAutomation(){
    const status=byId('hetk-extra-status'),assigned=byId('hetk-extra-assigned'),result=byId('hetk-extra-result'),due=byId('hetk-extra-due');
    const sync=()=>{const base=status.value==='unsatisfactory'?result.value:assigned.value;due.value=['assigned','unsatisfactory'].includes(status.value)?addOneCalendarMonth(base):'';};
    status.addEventListener('change',sync);assigned.addEventListener('change',sync);result.addEventListener('change',sync);sync();
  }

  function readExtraordinaryFromEditor(){
    const extra={status:String(byId('hetk-extra-status').value||'none'),scope:String(byId('hetk-extra-scope').value||'both'),assignedDate:String(byId('hetk-extra-assigned').value||''),decisionNo:String(byId('hetk-extra-decision').value||'').trim(),note:String(byId('hetk-extra-note').value||'').trim(),resultDate:String(byId('hetk-extra-result').value||''),dueDate:''};
    if(extra.status==='assigned') extra.dueDate=addOneCalendarMonth(extra.assignedDate);
    if(extra.status==='unsatisfactory') extra.dueDate=addOneCalendarMonth(extra.resultDate);
    return extra;
  }

  function validateExtraordinary(extra){
    if(extra.status==='none') return '';
    if(!['exam1','exam2','both'].includes(extra.scope) || !extra.assignedDate || !extra.decisionNo || !extra.note) return 'Navbatdan tashqari imtihon uchun qamrov, sana, qaror raqami va izohni kiriting.';
    if(['satisfactory','unsatisfactory'].includes(extra.status) && !extra.resultDate) return 'Navbatdan tashqari imtihon natijasi sanasini kiriting.';
    return '';
  }

  function readSpecialWorksFromEditor(){
    const result={};
    document.querySelectorAll('#hetk-special-editor-list .hetk-special-editor-row').forEach((row,index)=>{
      const decision=String(row.querySelector('[data-special-decision]').value||'-');
      const rawId=String(row.dataset.specialRow||'');
      const id=rawId && !rawId.startsWith('new_') ? rawId : 'sw_'+Date.now()+'_'+index+'_'+Math.random().toString(36).slice(2,6);
      result[id]={ruleName:'Maxsus ishlarga',decision};
    });
    return result;
  }

  function validateSafetyExam(exam,label){
    if(exam.newPosition)return '';
    if(parseDateStart(exam.examDate)>Date.now())return label+' sanasi kelajakda bo‘lishi mumkin emas.';
    if(!exam.examDate || !exam.grade || !exam.nextExamDate) return label+' uchun sana, baho va keyingi imtihon vaqtini to‘liq kiriting.';
    if(parseDateEnd(exam.nextExamDate)<parseDateStart(exam.examDate)) return label+'ning keyingi sanasi imtihon sanasidan oldin bo‘lishi mumkin emas.';
    return '';
  }

  function safetyExamChanged(before,after){
    return ['examDate','grade','nextExamDate'].some(key=>String((before&&before[key])||'')!==String((after&&after[key])||''));
  }

  function addSafetyHistory(history,record,editorName,editorRole,now){
    if(!record || (!record.exam1.examDate && !record.exam2.examDate)) return history;
    const id='h_'+now+'_'+Math.random().toString(36).slice(2,6);
    history[id]={exam1:record.exam1,exam2:record.exam2,extraordinaryExam:record.extraordinaryExam||defaultExtraordinaryExam(),group:record.group||'I',savedAt:now,savedByName:editorName,savedByRole:editorRole};
    return history;
  }

  function generatePermitCode(){
    const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const bytes=new Uint8Array(14);
    if(window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(bytes); else for(let i=0;i<bytes.length;i++) bytes[i]=Math.floor(Math.random()*256);
    let value='HETK-';
    for(let i=0;i<bytes.length;i++) value+=alphabet[bytes[i]%alphabet.length];
    return value;
  }

  async function uniquePermitCode(existing){
    if(existing) return existing;
    for(let i=0;i<5;i++){
      const code=generatePermitCode();
      const snap=await databaseRef.ref('PublicPermits/'+code).once('value');
      if(!snap.exists()) return code;
    }
    throw new Error('QR kodi yaratilmadi. Yana bir marta urinib ko‘ring.');
  }

  // QR sahifasidagi tashkilot nomi: ruxsat berilgan papkalar ichidan
  // yuqoridagi TET/ShET darajasi olinadi (oddiy U/J yoki shahar matni emas).
  function publicPermitTerritory(account){
    const ids=accountFolderRoots(account);
    const zone=account && teamWorkZonesCache[account.workZoneId];
    if(zone) workZoneRoots(zone).forEach(id=>{if(!ids.includes(id))ids.push(id);});
    const chains=ids.map(folderChainIds).filter(chain=>chain.length);
    const names=chains.map(chain=>chain.map(id=>String((teamFoldersCache[id]||{}).name||'')));
    for(const chain of names){
      const match=chain.find(name=>/(?:^|\s)(?:TET|ShET)\s*$/i.test(name));
      if(match) return match;
    }
    // Iyerarxiya: mamlakat / viloyat / TET-ShET. Nomdagi suffiks hali
    // to'ldirilmagan bo'lsa ham uchinchi pog'onadan foydalanamiz.
    for(const chain of names){if(chain.length>=3 && chain[2])return chain[2];}
    return '';
  }

  function publicPermitPayload(uid,account,safety){
    const merged=Object.assign({},account,{uid,safety});
    const state=permitState(merged);
    const special={};
    specialWorksList(safety).forEach(item=>{special[item.id]={ruleName:'Maxsus ishlarga',decision:item.decision||'-'};});
    return {
      active:![safety.exam1,safety.exam2].some(pendingPosition)&&!PERMIT_EXEMPT_ROLES.has(account.role) && safety.publicEnabled===true && account.active!==false,
      code:safety.publicCode||'',fullName:account.fullName||'Hodim',gender:normalizeGender(account.gender),
      role:getRoleLabel(account),region:account.workZoneName||account.region||'—',territoryName:publicPermitTerritory(account),
      // Profilning joriy surati Telegram xodimlar arxivida saqlanadi.
      // Maxfiy Telegram tokeni hech qachon QR yozuviga chiqarilmaydi.
      photoFileId:account.telegramPhotoFileId||'',
      photoUrl:/^https:\/\/[^\s]+$/i.test(String(account.photoUrl||'')) ? account.photoUrl : '',
      // Eski profil rasmi Telegramga o'tkazilmagan bo'lsa, QR uchun fallback.
      // Katta data-URL'larni takror yozib bazani og'irlashtirmaymiz.
      photoData:!account.telegramPhotoFileId && /^data:image\/(?:png|jpeg|webp);base64,/i.test(String(account.photoData||'')) && String(account.photoData).length<350000 ? account.photoData : '',
      certificateNo:safety.certificateNo||'',
      assignedGroup:safety.group||'I',effectiveGroup:effectiveSafetyGroup(merged),exam1:safety.exam1,exam2:safety.exam2,extraordinaryExam:safety.extraordinaryExam||defaultExtraordinaryExam(),
      specialWorks:special,stateKind:state.kind,stateText:state.text,updatedAt:safety.updatedAt||Date.now(),
      updatedByName:safety.updatedByName||'',organization:'HETK'
    };
  }

  async function syncPublicPermit(uid,account){
    if(!databaseRef || !account) return;
    const rec=safetyRecord(account);
    if(!rec.publicCode) return;
    await databaseRef.ref('PublicPermits/'+rec.publicCode).set(publicPermitPayload(uid,account,rec));
  }

  // Avvalgi QR'larni ko'chirish: faqat rasm va TET/ShET qatorlari.
  // Guvohnoma, imtihonlar va QR kodlarning o'ziga teginilmaydi.
  async function repairPublicPermitIdentity(){
    if(!databaseRef || !currentAccount || !(currentAccount.rootAccess || currentAccount.role==='super_admin')) return;
    const btn=byId('hetk-qr-identity-refresh');
    if(btn && btn.disabled)return;
    const original=btn && btn.innerHTML;
    if(btn){btn.disabled=true;btn.textContent='QR ma’lumotlari tekshirilmoqda...';}
    try{
      const [usersSnap,foldersSnap,zonesSnap]=await Promise.all([
        databaseRef.ref('users').once('value'),
        databaseRef.ref('Folders').once('value'),
        databaseRef.ref('WorkZones').once('value')
      ]);
      // Papkalar manbai doimo joriy Firebase; eski brauzer keshiga ishonmaymiz.
      teamFoldersCache=foldersSnap.val()||{};
      teamWorkZonesCache=zonesSnap.val()||{};
      const users=usersSnap.val()||{};
      let changed=0, skipped=0, failed=0;
      for(const [uid,account] of Object.entries(users)){
        if(!account || typeof account!=='object')continue;
        const safety=safetyRecord(account),code=String(safety.publicCode||'').trim();
        if(!code)continue;
        const newPayload=publicPermitPayload(uid,account,safety);
        try{
          const snap=await databaseRef.ref('PublicPermits/'+code).once('value');
          if(!snap.exists()){skipped++;continue;}
          const old=snap.val()||{};
          const patch={};
          for(const field of ['territoryName','photoFileId','photoUrl','photoData']){
            const newValue=newPayload[field]||'';
            if(newValue && newValue!==old[field])patch[field]=newValue;
          }
          if(Object.keys(patch).length){
            await databaseRef.ref('PublicPermits/'+code).update(patch);
            changed++;
          }else skipped++;
        }catch(error){failed++;console.warn('QR profil nusxasi yangilanmadi:',code,error);}
      }
      alert(`QR ma’lumotlari tekshirildi. Yangilandi: ${changed} ta. O‘zgarishsiz: ${skipped} ta. Xatolik: ${failed} ta.\nRasm yoki TET/ShET bazada biriktirilmagan bo‘lsa, tegishli profilni tekshiring.`);
    }catch(error){
      console.error('QR profil sinxronlash xatosi:',error);
      alert('QR ma’lumotlarini yangilab bo‘lmadi: '+(error.message||error));
    }finally{if(btn){btn.disabled=false;btn.innerHTML=original;}}
  }

  function safetyNoticeChanges(before,after){
    const rows=[];
    const add=(label,oldValue,newValue)=>{if(String(oldValue||'')!==String(newValue||'')) rows.push({label,before:oldValue||'—',after:newValue||'—'});};
    add('XTB guruhi',before.group,after.group);
    add('1-imtihon sanasi',formatDateOnly(before.exam1.examDate),formatDateOnly(after.exam1.examDate));
    add('1-imtihon bahosi',before.exam1.grade,after.exam1.grade);
    add('1-imtihon keyingi sana',formatDateOnly(before.exam1.nextExamDate),formatDateOnly(after.exam1.nextExamDate));
    add('2-imtihon sanasi',formatDateOnly(before.exam2.examDate),formatDateOnly(after.exam2.examDate));
    add('2-imtihon bahosi',before.exam2.grade,after.exam2.grade);
    add('2-imtihon keyingi sana',formatDateOnly(before.exam2.nextExamDate),formatDateOnly(after.exam2.nextExamDate));
    add('Navbatdan tashqari holat',before.extraordinaryExam.status,after.extraordinaryExam.status);
    add('Navbatdan tashqari qamrov',extraordinaryScopeLabel(before.extraordinaryExam.scope),extraordinaryScopeLabel(after.extraordinaryExam.scope));
    add('Qaror raqami',before.extraordinaryExam.decisionNo,after.extraordinaryExam.decisionNo);
    add('Navbatdan tashqari muddat',formatDateOnly(before.extraordinaryExam.dueDate),formatDateOnly(after.extraordinaryExam.dueDate));
    add('Maxsus ishlar',String(specialWorksList(before).length),String(specialWorksList(after).length));
    const result={};rows.forEach((row,index)=>{result[index]=row;});return result;
  }

  async function notifySafetyUpdated(uid,target,before,after){
    if(!uid || uid===currentAccount.uid) return;
    const now=Date.now(),changes=safetyNoticeChanges(before,after),updates={};
    const newlyAssigned=after.extraordinaryExam.status==='assigned' && (before.extraordinaryExam.status!=='assigned' || before.extraordinaryExam.assignedDate!==after.extraordinaryExam.assignedDate || before.extraordinaryExam.scope!==after.extraordinaryExam.scope);
    const employeeTitle=newlyAssigned?'Sizga navbatdan tashqari imtihon belgilandi':(currentAccount.fullName||'TB muhandisi')+' ruxsatnoma va imtihon ma’lumotlaringizni yangiladi';
    const masterTitle=newlyAssigned?(target.fullName||'Hodim')+'ga navbatdan tashqari imtihon belgilandi':(target.fullName||'Hodim')+' ruxsatnoma va imtihon ma’lumotlari yangilandi';
    let rows=[{recipientUid:uid,title:employeeTitle}];
    const zone=target.workZoneId && teamWorkZonesCache[target.workZoneId];
    const masterUid=zone && zone.currentMasterUid;
    if(masterUid && masterUid!==uid && masterUid!==currentAccount.uid) rows.push({recipientUid:masterUid,title:masterTitle});
    const recipientUids=Array.from(new Set(rows.map(row=>row.recipientUid).filter(Boolean)));
    recipientUids.forEach(recipientUid=>{
      const row=rows.find(x=>x.recipientUid===recipientUid)||{recipientUid,title:masterTitle};
      const noticeId=databaseRef.ref('UserNotifications/'+row.recipientUid).push().key;
      updates['UserNotifications/'+row.recipientUid+'/'+noticeId]={id:noticeId,kind:'activity',action:newlyAssigned?'extraordinary_exam_assigned':'safety_update',read:false,title:row.title,actorUid:currentAccount.uid,actorName:currentAccount.fullName||'',actorRole:getRoleLabel(currentAccount),elementName:target.fullName||'Hodim',folderPath:target.workZoneName||target.region||'—',changes,createdAt:now,expiresAt:now+SAFETY_NOTICE_LIFETIME_MS};
    });
    await databaseRef.ref().update(updates);
    await safeSendBrowserPush(recipientUids,'notifications',newlyAssigned?'Navbatdan tashqari imtihon':'Ruxsatnoma yangilandi',masterTitle,{action:newlyAssigned?'extraordinary_exam_assigned':'safety_update'});
  }

  async function saveSafetyPermit(uid){
    const raw=teamUsersCache[uid]; if(!raw) return;
    const target=Object.assign({uid},raw); if(!canEditSafetyPermit(target)) return;
    const before=safetyRecord(target);
    let group=String(byId('hetk-safety-group').value||'I');
    const certificateNo=String(byId('hetk-safety-cert').value||'').trim();
    const exam1=readSafetyExamFromEditor(1);
    const exam2=readSafetyExamFromEditor(2);
    const extraordinaryExam=readExtraordinaryFromEditor();
    const specialWorks=readSpecialWorksFromEditor();
    let publicEnabled=!!byId('hetk-safety-public').checked;
    const notes=String(byId('hetk-safety-notes').value||'').trim();
    const msg=byId('hetk-safety-editor-msg'); const btn=byId('hetk-safety-save');
    for(const [i,e] of [exam1,exam2].entries()){
      const prior=before['exam'+(i+1)];
      if(prior.newPosition&&!e.examDate&&!e.grade)Object.assign(e,prior);
      if(before.transferDate&&e.examDate&&e.examDate<before.transferDate){msg.className='hetk-user-editor-message show error';msg.textContent='Imtihon sanasi o‘tkazish sanasidan oldin bo‘lishi mumkin emas.';return;}
    }
    if(exam1.newPosition||exam2.newPosition){group='I';publicEnabled=false;}
    const examError=validateSafetyExam(exam1,'1-imtihon') || validateSafetyExam(exam2,'2-imtihon') || validateExtraordinary(extraordinaryExam);
    if(examError){msg.className='hetk-user-editor-message show error';msg.textContent=examError;return;}
    const incompleteSpecial=Object.values(specialWorks).some(item=>!SPECIAL_WORK_DECISIONS.includes(item.decision));
    if(incompleteSpecial){msg.className='hetk-user-editor-message show error';msg.textContent='Maxsus ishlar qatorida komissiya qarorini ro‘yxatdan tanlang.';return;}
    setBusy(btn,true,'Saqlanmoqda...');
    try{
      const fresh=window.HETKData?(await window.HETKData.readUsers(true)).val()[uid]:(await databaseRef.ref('users/'+uid).once('value')).val();
      if(!fresh||(fresh.transferId||'')!==(byId('hetk-safety-overlay')?.dataset.transfer||''))throw new Error('Xodim lavozimi o‘zgardi. Sahifani yangilang.');
      const now=Date.now(); const roleLabel=getRoleLabel(currentAccount);const editorName=currentAccount.fullName||currentAccount.login||'';
      const publicCode=publicEnabled ? await uniquePermitCode(before.publicCode) : (before.publicCode||'');
      let history=Object.assign({},before.history||{});
      if(safetyExamChanged(before.exam1,exam1) || safetyExamChanged(before.exam2,exam2) || JSON.stringify(before.extraordinaryExam)!==JSON.stringify(extraordinaryExam)) history=addSafetyHistory(history,before,editorName,roleLabel,now);
      Object.keys(specialWorks).forEach(id=>{specialWorks[id]=Object.assign({},specialWorks[id],{updatedAt:now,updatedBy:currentAccount.uid,updatedByName:editorName});});
      const safety={transferDate:before.transferDate||null,group,certificateNo,examDate:exam1.examDate,validUntil:exam1.nextExamDate,exam1,exam2,extraordinaryExam,specialWorks,history,publicCode,publicEnabled,publicIssuedAt:before.publicIssuedAt||(publicEnabled?now:0),publicIssuedBy:before.publicIssuedBy||(publicEnabled?currentAccount.uid:''),notes,updatedAt:now,updatedBy:currentAccount.uid,updatedByName:editorName,updatedByRole:roleLabel};
      // Asosiy yozuvni QR va indekslardan alohida saqlaymiz. Qo‘shimcha
      // nusxalardan bittasida ruxsat muammosi bo‘lsa, guvohnomaning o‘zi
      // bekor bo‘lib ketmasligi kerak.
      try{await databaseRef.ref('users/'+uid+'/safety').set(safety);}
      catch(error){throw new Error('Asosiy guvohnoma bazaga saqlanmadi: '+(error.message||'ruxsat yo‘q'));}
      if(publicCode){
        try{await databaseRef.ref('PublicPermits/'+publicCode).set(publicPermitPayload(uid,target,safety));}
        catch(error){console.warn('Ochiq QR nusxasi yangilanmadi:',error);}
      }
      const changedTarget=Object.assign({},target,{safety,updatedAt:now});
      // Telegram faqat saytning asosiy yozuvi va hududiy indeks nusxalari
      // muvaffaqiyatli saqlangandan keyin yangilanadi. Indeks xatosini yashirish
      // Telegramda yangi, saytda eski ma’lumot ko‘rinishiga sabab bo‘lardi.
      if(window.HETKData&&typeof window.HETKData.syncUserField==='function'){
        try{await window.HETKData.syncUserField(uid,changedTarget,'safety',safety);}
        catch(error){throw new Error('Guvohnoma bazaga saqlandi, lekin hodimlar ro‘yxatidagi nusxasi yangilanmadi: '+(error.message||'ruxsat yo‘q'));}
      }
      // Viloyat/tuman TB profili boshqa hodimning safety yozuvini yangilashi
      // mumkin, ammo xavfsizlik qoidasi bo‘yicha users/$uid dan bevosita
      // qayta o‘qiy olmaydi. Yuqoridagi update() va syncUserField() promise-lari
      // muvaffaqiyatli tugashi saqlanganini tasdiqlaydi; qayta read qilish
      // noto‘g‘ri PERMISSION_DENIED chiqarardi.
      teamUsersCache[uid]=changedTarget;
      refreshTeamUI(uid);
      // Guvohnoma saytda saqlangandan keyin eski Telegram messageId topilmasa
      // foydalanuvchini alert bilan to‘xtatmaymiz. Yangi takroriy post ham
      // yuborilmaydi; xato faqat konsolda qayd etiladi.
      const syncedTarget=await safeSyncEmployeeTelegram(uid,changedTarget,{showError:false});
      teamUsersCache[uid]=Object.assign({},changedTarget,syncedTarget);
      refreshTeamUI(uid);
      try{await notifySafetyUpdated(uid,target,before,safety);}catch(noticeError){console.warn('Ruxsatnoma bildirishnomasi yuborilmadi:',noticeError);}
      closeSafetyOverlay();
    }catch(e){msg.className='hetk-user-editor-message show error';msg.textContent=friendlyAuthError(e);}finally{setBusy(btn,false);}
  }

  function permitPublicUrl(code){
    const url=new URL(window.location.href);url.search='';url.hash='';url.searchParams.set('permit',code);return url.href;
  }

  function closeSafetyQr(){const el=byId('hetk-safety-qr-overlay');if(el) el.remove();}

  function qrCanvasDataUrl(link,size){
    return new Promise((resolve,reject)=>{
      if(typeof QRCode!=='function') return reject(new Error('QR kutubxonasi yuklanmadi.'));
      const host=document.createElement('div');host.style.cssText='position:fixed;left:-10000px;top:-10000px;width:'+size+'px;height:'+size+'px;background:#fff';document.body.appendChild(host);
      try{
        new QRCode(host,{text:link,width:size,height:size,colorDark:'#001f35',colorLight:'#ffffff',correctLevel:QRCode.CorrectLevel.H});
        let settled=false;
        const timer=setTimeout(()=>{if(settled)return;settled=true;host.remove();reject(new Error('QR tayyorlash vaqti tugadi. Sahifani yangilab qayta urinib ko‘ring.'));},15000);
        setTimeout(()=>{if(settled)return;try{const canvas=host.querySelector('canvas'),img=host.querySelector('img');const finish=()=>{if(settled)return;settled=true;clearTimeout(timer);const value=canvas&&canvas.width?canvas.toDataURL('image/png'):(img&&img.src?img.src:'');host.remove();value?resolve(value):reject(new Error('QR rasmi tayyorlanmadi.'));};if(img&&!canvas&&!img.complete){img.onload=finish;img.onerror=()=>{if(settled)return;settled=true;clearTimeout(timer);host.remove();reject(new Error('QR rasmi tayyorlanmadi.'));};}else finish();}catch(error){if(settled)return;settled=true;clearTimeout(timer);host.remove();reject(error);}},0);
      }catch(error){host.remove();reject(error);}
    });
  }

  function qrPrintDocument(items,autoPrint,popup){
    const cards=items.map(item=>`<article class="qr-label"><img src="${escapeAttr(String(item.image||''))}" alt="QR"><b>${escapeHtml(String(item.name||'Hodim'))}</b><small>${escapeHtml(String(item.code||''))}</small></article>`).join('');
    popup=popup||window.open('','_blank');if(!popup){alert('Chop oynasi bloklandi. Brauzerda yangi oynalarga ruxsat bering.');return;}
    popup.document.open();popup.document.write(`<!doctype html><html lang="uz"><head><meta charset="utf-8"><title>HETK QR kodlari</title><style>@page{size:A4 portrait;margin:10mm}*{box-sizing:border-box}html,body{margin:0;padding:0;background:#fff;color:#001f35;font-family:Arial,sans-serif}.sheet{display:grid;grid-template-columns:repeat(5,35mm);grid-auto-rows:40mm;gap:6mm 3.75mm;align-content:start}.qr-label{width:35mm;height:40mm;margin:0;padding:1.5mm;border:.2mm dashed #b8c5cc;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;overflow:hidden;break-inside:avoid;page-break-inside:avoid}.qr-label img{display:block;width:30mm;height:30mm;object-fit:contain}.qr-label b{display:block;width:100%;margin-top:.5mm;font-size:6.5pt;line-height:1.05;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.qr-label small{display:block;width:100%;font-size:4.8pt;line-height:1;text-align:center;color:#486172;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}@media screen{body{padding:10mm}.sheet{width:190mm;margin:auto}}</style></head><body><main class="sheet">${cards}</main><script>window.addEventListener('load',function(){${autoPrint?'setTimeout(function(){window.print()},250);':''}});<\/script></body></html>`);popup.document.close();
  }

  async function printQrItems(rows){
    if(!rows.length)return alert('Chop etish uchun hodim tanlanmagan.');
    const popup=window.open('','_blank');if(!popup)return alert('Chop oynasi bloklandi. Brauzerda yangi oynalarga ruxsat bering.');
    popup.document.write('<!doctype html><title>QR tayyorlanmoqda...</title><p style="font:16px Arial;padding:30px">QR kodlar tayyorlanmoqda...</p>');
    try{const items=[];for(const row of rows)items.push({name:row.fullName||'Hodim',code:row.code,image:await qrCanvasDataUrl(permitPublicUrl(row.code),420)});qrPrintDocument(items,true,popup);}catch(error){popup.close();throw error;}
  }

  async function downloadQrPng(account,rec){
    try{
      const qr=await qrCanvasDataUrl(permitPublicUrl(rec.publicCode),1063),canvas=document.createElement('canvas');canvas.width=1240;canvas.height=1417;const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);const image=new Image();image.src=qr;await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=reject;});ctx.drawImage(image,88,55,1063,1063);ctx.fillStyle='#001f35';ctx.textAlign='center';ctx.font='700 44px Arial';const name=String(account.fullName||'Hodim');ctx.fillText(name.length>38?name.slice(0,37)+'…':name,620,1190);ctx.fillStyle='#486172';ctx.font='30px monospace';ctx.fillText(String(rec.publicCode||''),620,1250);ctx.strokeStyle='#b8c5cc';ctx.lineWidth=3;ctx.setLineDash([12,10]);ctx.strokeRect(2,2,1236,1413);const link=document.createElement('a');link.download='HETK-QR-'+String(name).replace(/[^a-zA-Z0-9\u0400-\u04FF]+/g,'-').replace(/^-|-$/g,'')+'.png';link.href=canvas.toDataURL('image/png');link.click();
    }catch(error){alert(friendlyAuthError(error));}
  }

  function loadQrPdfLibrary(){
    if(window.PDFLib)return Promise.resolve();
    return new Promise((resolve,reject)=>{const old=document.querySelector('script[data-hetk-qr-pdf]');if(old){old.addEventListener('load',()=>window.PDFLib?resolve():reject(new Error('PDF moduli yuklanmadi.')),{once:true});old.addEventListener('error',()=>reject(new Error('PDF moduli yuklanmadi.')),{once:true});return;}const script=document.createElement('script');script.src='pdf-lib.min.js?v=1.0';script.dataset.hetkQrPdf='1';script.onload=()=>window.PDFLib?resolve():reject(new Error('PDF moduli yuklanmadi.'));script.onerror=()=>reject(new Error('PDF moduli yuklanmadi.'));document.head.appendChild(script);});
  }

  async function qrLabelDataUrl(row){
    const qr=await qrCanvasDataUrl(permitPublicUrl(row.code),360),canvas=document.createElement('canvas');canvas.width=420;canvas.height=480;const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,420,480);const image=new Image();image.src=qr;await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=reject;});ctx.drawImage(image,30,16,360,360);ctx.fillStyle='#001f35';ctx.textAlign='center';ctx.font='700 22px Arial';let name=String(row.fullName||'Hodim');if(name.length>32)name=name.slice(0,31)+'…';ctx.fillText(name,210,414);ctx.fillStyle='#486172';ctx.font='15px monospace';ctx.fillText(String(row.code||''),210,444);ctx.strokeStyle='#aebec7';ctx.lineWidth=2;ctx.setLineDash([8,6]);ctx.strokeRect(1,1,418,478);return canvas.toDataURL('image/png');
  }

  async function downloadQrPdf(rows,onProgress){
    if(!rows.length)throw new Error('PDF uchun kamida bitta hodimni tanlang.');
    await loadQrPdfLibrary();
    const pdf=await PDFLib.PDFDocument.create(),pageWidth=595.28,pageHeight=841.89,mm=72/25.4,labelW=35*mm,labelH=40*mm,gapX=3.75*mm,gapY=6*mm,marginX=10*mm,marginY=10*mm;
    let page=null;
    for(let i=0;i<rows.length;i++){
      if(i%30===0)page=pdf.addPage([pageWidth,pageHeight]);
      const slot=i%30,col=slot%5,row=Math.floor(slot/5),png=await pdf.embedPng(await qrLabelDataUrl(rows[i]));
      const x=marginX+col*(labelW+gapX),y=pageHeight-marginY-labelH-row*(labelH+gapY);page.drawImage(png,{x,y,width:labelW,height:labelH});
      if(onProgress)onProgress(i+1,rows.length);
    }
    const bytes=await pdf.save(),blob=new Blob([bytes],{type:'application/pdf'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='HETK-QR-kodlari-'+new Date().toISOString().slice(0,10)+'.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
  }

  function closeQrBatch(){const el=byId('hetk-qr-batch-overlay');if(el)el.remove();}

  function openQrBatch(){
    if(!isSafetyOfficer(currentAccount))return;
    const visible=getVisibleUsers().filter(u=>!PERMIT_EXEMPT_ROLES.has(u.role));
    const ready=visible.filter(u=>{const rec=safetyRecord(u);return ![rec.exam1,rec.exam2].some(pendingPosition)&&rec.publicEnabled&&rec.publicCode&&u.active!==false;});
    const readyById={};ready.forEach(u=>readyById[u.uid]=u);const selected=new Set(),expanded=new Set(['__root__']);
    const overlay=document.createElement('div');overlay.id='hetk-qr-batch-overlay';overlay.className='hetk-safety-overlay';
    overlay.innerHTML=`<div class="hetk-safety-overlay-backdrop" data-close-qr-batch></div><div class="hetk-qr-batch-dialog"><header><div><small>A4 · 35 × 40 mm</small><h3>Hodimlarning QR kodlarini chiqarish</h3><p>Hududlarni + orqali oching. Tanlov boshqa hududga o‘tganda ham saqlanadi.</p></div><button type="button" data-close-qr-batch><i class="fas fa-times"></i></button></header><div class="hetk-qr-batch-search"><i class="fas fa-search"></i><input id="hetk-qr-batch-search" placeholder="Hodim, U/J, tuman yoki viloyatni qidiring..."></div><div class="hetk-qr-batch-tools"><button type="button" id="hetk-qr-batch-all">Ko‘rinayotganlarning hammasini tanlash</button><button type="button" id="hetk-qr-batch-clear"><i class="fas fa-times"></i> Tanlovni tozalash</button><span id="hetk-qr-batch-count">0 ta tanlangan</span></div><div class="hetk-qr-batch-list" id="hetk-qr-batch-list"></div><footer><button type="button" data-close-qr-batch>Bekor qilish</button><button type="button" id="hetk-qr-batch-pdf" class="pdf" ${ready.length?'':'disabled'}><i class="fas fa-file-pdf"></i> PDF yuklab olish</button><button type="button" id="hetk-qr-batch-print" ${ready.length?'':'disabled'}><i class="fas fa-print"></i> Chop etish</button></footer></div>`;
    document.body.appendChild(overlay);overlay.querySelectorAll('[data-close-qr-batch]').forEach(x=>x.addEventListener('click',closeQrBatch));
    const list=byId('hetk-qr-batch-list'),search=byId('hetk-qr-batch-search'),count=byId('hetk-qr-batch-count');let shownReady=ready.slice();
    const selectedRows=()=>Array.from(selected).map(uid=>{const u=readyById[uid];return Object.assign({},u,{code:safetyRecord(u).publicCode});}).filter(x=>x.code);
    const updateCount=()=>{count.textContent=selected.size+' ta tanlangan';};
    const userRow=(u,depth)=>`<label class="hetk-qr-tree-user" style="--qr-depth:${depth}"><input type="checkbox" data-qr-batch-user="${escapeAttr(u.uid)}" ${selected.has(u.uid)?'checked':''}><span><b>${escapeHtml(u.fullName||'Hodim')}</b><small>${escapeHtml(getRoleLabel(u))} · ${escapeHtml(u.workZoneName||u.region||'—')}</small></span><i class="fas fa-check"></i></label>`;
    const treeNode=(nodes,id,depth,searching)=>{const node=nodes[id];if(!node||!node.count)return'';const children=Array.from(node.children).filter(cid=>nodes[cid]&&nodes[cid].count).sort((a,b)=>String(nodes[a].name||'').localeCompare(String(nodes[b].name||'')));const users=node.users.slice().sort((a,b)=>String(a.fullName||'').localeCompare(String(b.fullName||'')));const open=searching||expanded.has(id);let html='';if(id!=='__root__')html+=`<button type="button" class="hetk-qr-tree-node ${node.type}" data-qr-tree-toggle="${escapeAttr(id)}" style="--qr-depth:${depth}"><i class="fas ${open?'fa-minus':'fa-plus'}"></i><span>${escapeHtml(node.name)}</span><b>${node.count}</b></button>`;if(id==='__root__'||open){const next=id==='__root__'?0:depth+1;html+=users.map(u=>userRow(u,next)).join('')+children.map(ch=>treeNode(nodes,ch,next,searching)).join('');}return html;};
    const render=()=>{const q=String(search.value||'').trim().toLowerCase();shownReady=q?ready.filter(u=>[u.fullName,getRoleLabel(u),u.workZoneName,u.region,accountFolderRoots(u).map(folderPath).join(' ')].join(' ').toLowerCase().includes(q)):ready.slice();list.innerHTML=shownReady.length?treeNode(buildTeamTree(shownReady),'__root__',0,!!q):'<div class="hetk-qr-batch-empty">Mos hodim topilmadi.</div>';list.querySelectorAll('[data-qr-tree-toggle]').forEach(btn=>btn.addEventListener('click',()=>{const id=btn.dataset.qrTreeToggle;expanded.has(id)?expanded.delete(id):expanded.add(id);render();}));list.querySelectorAll('[data-qr-batch-user]').forEach(input=>input.addEventListener('change',()=>{input.checked?selected.add(input.dataset.qrBatchUser):selected.delete(input.dataset.qrBatchUser);updateCount();}));};
    search.addEventListener('input',render);byId('hetk-qr-batch-all').addEventListener('click',()=>{shownReady.forEach(u=>selected.add(u.uid));render();updateCount();});byId('hetk-qr-batch-clear').addEventListener('click',()=>{selected.clear();render();updateCount();});
    const print=byId('hetk-qr-batch-print');print.addEventListener('click',async()=>{const rows=selectedRows();if(!rows.length)return alert('Kamida bitta hodimni tanlang.');setBusy(print,true,'QR tayyorlanmoqda...');try{await printQrItems(rows);}catch(error){alert(friendlyAuthError(error));}finally{setBusy(print,false);}});
    const pdf=byId('hetk-qr-batch-pdf');pdf.addEventListener('click',async()=>{const rows=selectedRows();if(!rows.length)return alert('Kamida bitta hodimni tanlang.');setBusy(pdf,true,'PDF tayyorlanmoqda...');try{await downloadQrPdf(rows,(done,total)=>{pdf.innerHTML='<i class="fas fa-circle-notch fa-spin"></i> '+done+'/'+total;});}catch(error){alert(friendlyAuthError(error));}finally{setBusy(pdf,false);pdf.innerHTML='<i class="fas fa-file-pdf"></i> PDF yuklab olish';}});
    render();updateCount();
  }

  function openSafetyQr(uid){
    const raw=teamUsersCache[uid] || (currentAccount && currentAccount.uid===uid ? currentAccount : null);
    if(!raw || PERMIT_EXEMPT_ROLES.has(raw.role)) return;
    const rec=safetyRecord(raw);
    if([rec.exam1,rec.exam2].some(pendingPosition)||!rec.publicEnabled || !rec.publicCode) return alert('QR ruxsatnoma TB muhandisi tomonidan hali faollashtirilmagan.');
    closeSafetyQr();
    const link=permitPublicUrl(rec.publicCode);
    const overlay=document.createElement('div');overlay.id='hetk-safety-qr-overlay';overlay.className='hetk-safety-overlay hetk-safety-qr-overlay';
    overlay.innerHTML=`<div class="hetk-safety-overlay-backdrop" data-close-qr></div><div class="hetk-qr-dialog"><button type="button" class="hetk-qr-close" data-close-qr><i class="fas fa-times"></i></button><div class="hetk-qr-brand"><i class="fas fa-bolt"></i><b>HETK</b></div><h3>Ruxsatnomani tekshirish QR kodi</h3><p>${escapeHtml(raw.fullName||'Hodim')}</p><div id="hetk-safety-qr-image"></div><code>${escapeHtml(rec.publicCode)}</code><small>Chopda o‘lcham 35 × 40 mm, QR kodi 30 × 30 mm bo‘lib chiqadi.</small><div class="hetk-qr-actions"><button type="button" id="hetk-qr-copy"><i class="fas fa-link"></i> Havolani nusxalash</button><button type="button" id="hetk-qr-download"><i class="fas fa-download"></i> PNG yuklab olish</button><button type="button" id="hetk-qr-print"><i class="fas fa-print"></i> Chop etish</button></div></div>`;
    document.body.appendChild(overlay);
    overlay.querySelectorAll('[data-close-qr]').forEach(btn=>btn.addEventListener('click',closeSafetyQr));
    const box=byId('hetk-safety-qr-image');
    if(typeof QRCode==='function') new QRCode(box,{text:link,width:240,height:240,colorDark:'#001f35',colorLight:'#ffffff',correctLevel:QRCode.CorrectLevel.H});
    else box.innerHTML='<div class="hetk-qr-error">QR kutubxonasi yuklanmadi. Sahifani internet bilan yangilang.</div>';
    byId('hetk-qr-copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(link);alert('QR havolasi nusxalandi.');}catch(_e){prompt('Havolani nusxalang:',link);}});
    byId('hetk-qr-download').addEventListener('click',()=>downloadQrPng(raw,rec));
    byId('hetk-qr-print').addEventListener('click',async()=>{try{await printQrItems([{fullName:raw.fullName||'Hodim',code:rec.publicCode}]);}catch(error){alert(friendlyAuthError(error));}});
  }

  function publicPermitExamHtml(exam,index){
    const state=safetyExamState(exam);
    return `<article class="hetk-public-exam ${state.kind}"><div><b>${index}-imtihon</b><span>${escapeHtml(state.text)}</span></div><p>${SAFETY_EXAM_SUBJECTS['exam'+index].map(escapeHtml).join(' · ')}</p><dl><div><dt>Imtihon sanasi</dt><dd>${escapeHtml(formatDateOnly(exam.examDate))}</dd></div><div><dt>Baho</dt><dd>${escapeHtml(exam.grade||'—')}</dd></div><div><dt>Keyingi imtihon</dt><dd>${escapeHtml(formatDateOnly(exam.nextExamDate))}</dd></div></dl></article>`;
  }

  function publicExtraordinaryHtml(extra){
    extra=Object.assign(defaultExtraordinaryExam(),extra||{});if(extra.status==='none') return '';
    return `<section class="hetk-public-special-wrap"><h3>Navbatdan tashqari imtihon</h3>${extraordinaryExamHtml(extra)}</section>`;
  }

  function publicSpecialHtml(record){
    const items=specialWorksList(record);
    if(!items.length) return '<div class="hetk-public-special-empty">Maxsus ishlar bo‘yicha ruxsat kiritilmagan.</div>';
    return `<div class="hetk-public-special">${items.map(item=>`<div><i class="fas fa-hard-hat"></i><span><b>${escapeHtml(item.decision||'-')}</b><small>Maxsus ishlarga</small></span></div>`).join('')}</div>`;
  }

  function closePublicPermitViewer(){
    const el=byId('hetk-public-permit-overlay');if(el) el.remove();publicPermitMode=false;
    try{const url=new URL(window.location.href);url.searchParams.delete('permit');history.replaceState(null,'',url.pathname+url.search+url.hash);}catch(_e){}
    if(!auth || !auth.currentUser) setOverlayVisible(true);
  }

  function publicPermitShell(code,content){
    let overlay=byId('hetk-public-permit-overlay');
    if(!overlay){overlay=document.createElement('div');overlay.id='hetk-public-permit-overlay';overlay.className='hetk-public-permit-overlay';document.body.appendChild(overlay);}
    overlay.innerHTML=`<div class="hetk-public-permit-page"><header><div><i class="fas fa-bolt"></i><b>HETK</b></div><span>Ruxsatnomani tekshirish</span><button type="button" data-close-public><i class="fas fa-times"></i></button></header>${content}<footer>QR kodi: ${escapeHtml(code)} · Ma’lumot HETK tizimidan olindi</footer></div>`;
    overlay.querySelector('[data-close-public]').addEventListener('click',closePublicPermitViewer);
  }

  async function openPublicPermitViewer(code){
    publicPermitMode=true;setOverlayVisible(false);
    publicPermitShell(code,'<div class="hetk-public-loading"><i class="fas fa-circle-notch fa-spin"></i><p>Ruxsatnoma tekshirilmoqda...</p></div>');
    try{
      const snap=await databaseRef.ref('PublicPermits/'+code).once('value');
      const record=snap.val();
      const exemptTitle=record && [...PERMIT_EXEMPT_ROLES].some(key=>record.role===key || currentTitle(record.role)===ROLE_DEFS[key].label);
      if(!record || exemptTitle || record.active!==true){publicPermitShell(code,'<div class="hetk-public-invalid"><i class="fas fa-times-circle"></i><h2>Ruxsatnoma faol emas</h2><p>QR kodi topilmadi, hodim bloklangan yoki ruxsatnoma o‘chirilgan.</p></div>');return;}
      const state={kind:record.stateKind||'none',text:record.stateText||'—'};
      const rec={specialWorks:record.specialWorks||{}};
      const profilePhoto=record.photoFileId ? telegramProfilePhotoUrl(record.photoFileId) :
        (/^https:\/\/[^\s]+$/i.test(String(record.photoUrl||'')) ? record.photoUrl :
        (/^data:image\/(?:png|jpeg|webp);base64,/i.test(String(record.photoData||'')) ? record.photoData : defaultAvatarUrl(record.gender)));
      const fallbackPhoto=defaultAvatarUrl(record.gender);
      const territory=record.territoryName||'TET / ShET ko‘rsatilmagan';
      const isValid=![record.exam1,record.exam2].some(pendingPosition)&&state.kind!=='newPosition'&&state.kind!=='expired' && state.kind!=='danger' && state.kind!=='none';
      const verifiedText=isValid?'Guvohnoma haqiqiy':'Guvohnoma holatini tekshiring';
      publicPermitShell(code,`<main class="hetk-public-permit-content hetk-public-redesign">
        <section class="hetk-public-person">
          <img class="hetk-public-photo" src="${escapeAttr(profilePhoto)}" data-fallback="${escapeAttr(fallbackPhoto)}" alt="${escapeAttr(record.fullName||'Hodim')} profil rasmi">
          <div class="hetk-public-identity"><small><i class="fas fa-check-circle"></i> Tasdiqlangan hodim</small><h1>${escapeHtml(record.fullName||'Hodim')}</h1><p><i class="fas fa-briefcase"></i> ${escapeHtml(currentTitle(record.role)||'—')}</p><span><i class="fas fa-map-marker-alt"></i>${escapeHtml(record.region||'—')}</span></div>
          <div class="hetk-public-organization"><img src="hetk-territorial-logo.png" alt="Hududiy Elektr Tarmoqlari emblemasi"><b>${escapeHtml(territory)}</b></div>
        </section>
        <section class="hetk-public-status ${escapeAttr(state.kind)}"><div><i class="fas ${isValid?'fa-check-circle':'fa-exclamation-triangle'}"></i><b>${verifiedText}</b><span>· ${escapeHtml(state.text)}</span></div><small><i class="far fa-calendar-alt"></i> Tekshirilgan vaqt: ${escapeHtml(formatProfileDate(Date.now()))}</small></section>
        <section class="hetk-public-details"><h3><i class="far fa-id-card"></i> Guvohnoma ma’lumotlari</h3><div class="hetk-public-group"><div><small>Guvohnoma №</small><b>${escapeHtml(record.certificateNo||'—')}</b></div><div><small>Belgilangan guruh</small><b>${escapeHtml(record.assignedGroup||'I')} guruh</b></div><div><small>Amaldagi guruh</small><b class="${record.effectiveGroup!==record.assignedGroup?'expired':''}">${escapeHtml(record.effectiveGroup||'I')} guruh</b></div><div><small>Yangilangan</small><b>${escapeHtml(formatProfileDate(record.updatedAt))}</b></div></div></section>
        <section class="hetk-public-exams-wrap"><h3><i class="fas fa-bolt"></i> Imtihonlar</h3><div class="hetk-public-exams">${publicPermitExamHtml(record.exam1||defaultSafetyExam(),1)}${publicPermitExamHtml(record.exam2||defaultSafetyExam(),2)}</div></section>
        ${publicExtraordinaryHtml(record.extraordinaryExam)}
        <section class="hetk-public-special-wrap"><h3><i class="fas fa-hard-hat"></i> Maxsus ishlarga ruxsatlar</h3>${publicSpecialHtml(rec)}</section>
        <div class="hetk-public-verified"><i class="fas fa-shield-alt"></i><span><b>Ma’lumotlar bazadan tekshirildi</b><small>Guvohnoma holati Firebase bazasidagi joriy ma’lumotdan olinadi.</small></span></div>
        <div class="hetk-public-scene" role="img" aria-label="6–10 kV elektr tarmog‘ida ishlayotgan elektromontyor"></div>
      </main>`);
      const photo=byId('hetk-public-permit-overlay')?.querySelector('.hetk-public-photo');
      if(photo){
        const alternates=[record.photoUrl,record.photoData,photo.dataset.fallback].filter(url=>
          /^https:\/\//i.test(String(url||'')) || /^data:image\/(?:png|jpeg|webp);base64,/i.test(String(url||'')) || url===photo.dataset.fallback);
        let next=0;
        photo.addEventListener('error',()=>{if(next<alternates.length){photo.src=alternates[next++];}},false);
      }
    }catch(error){publicPermitShell(code,`<div class="hetk-public-invalid"><i class="fas fa-wifi"></i><h2>Ma’lumot ochilmadi</h2><p>Internetni yoki Firebase’dagi PublicPermits o‘qish qoidasini tekshiring.</p></div>`);}
  }

  async function openPublicPermitFromUrl(){
    let code='';try{code=String(new URL(window.location.href).searchParams.get('permit')||'').trim();}catch(_e){}
    if(!code) return false;
    await openPublicPermitViewer(code);return true;
  }

  function closeDisciplineOverlay(){ const el=byId('hetk-discipline-overlay'); if(el) el.remove(); }

  function openDisciplineEditor(uid){
    const raw=teamUsersCache[uid]; if(!raw) return;
    const target=Object.assign({uid},raw); if(!canManageDiscipline(target)) return;
    closeDisciplineOverlay();
    const overlay=document.createElement('div');overlay.id='hetk-discipline-overlay';overlay.className='hetk-safety-overlay';
    overlay.innerHTML=`<div class="hetk-safety-overlay-backdrop" data-close-discipline></div><div class="hetk-safety-editor hetk-discipline-editor"><header><div><small>${escapeHtml(target.fullName||'Hodim')}</small><h3>Intizomiy chora</h3></div><button type="button" data-close-discipline><i class="fas fa-times"></i></button></header><div class="hetk-safety-editor-body"><div id="hetk-discipline-msg" class="hetk-user-editor-message"></div><div class="hetk-discipline-type"><label><input type="radio" name="hetk-discipline-type" value="warning" checked><span><i class="fas fa-exclamation-circle"></i> Ogohlantirish</span></label><label><input type="radio" name="hetk-discipline-type" value="reprimand"><span><i class="fas fa-gavel"></i> Hayfsan</span></label></div><label class="hetk-safety-notes-label"><span>Sababi *</span><textarea id="hetk-discipline-reason" rows="4" placeholder="Ogohlantirish yoki hayfsan sababini yozing"></textarea></label><div class="hetk-discipline-rule"><i class="fas fa-clock"></i> Chora berilgan vaqtdan boshlab 1 yil amal qiladi va muddat tugagach faol ro‘yxatdan avtomatik chiqadi.</div></div><footer><button type="button" data-close-discipline>Bekor qilish</button><button type="button" id="hetk-discipline-save"><i class="fas fa-check"></i> Tasdiqlash</button></footer></div>`;
    document.body.appendChild(overlay);
    overlay.querySelectorAll('[data-close-discipline]').forEach(x=>x.addEventListener('click',closeDisciplineOverlay));
    byId('hetk-discipline-save').addEventListener('click',()=>saveDisciplinaryAction(uid));
  }

  async function saveDisciplinaryAction(uid){
    const raw=teamUsersCache[uid]; if(!raw) return;
    const target=Object.assign({uid},raw); if(!canManageDiscipline(target)) return;
    const type=(document.querySelector('input[name="hetk-discipline-type"]:checked')||{}).value||'warning';
    const reason=String(byId('hetk-discipline-reason').value||'').trim(); const msg=byId('hetk-discipline-msg'); const btn=byId('hetk-discipline-save');
    if(reason.length<3){msg.className='hetk-user-editor-message show error';msg.textContent='Sababini yozing.';return;}
    setBusy(btn,true,'Saqlanmoqda...');
    try{
      const now=Date.now(); const ref=databaseRef.ref('users/'+uid+'/disciplinaryActions').push();
      const action={type,reason,issuedAt:now,expiresAt:now+DISCIPLINE_LIFETIME_MS,issuedByUid:currentAccount.uid,issuedByName:currentAccount.fullName||currentAccount.login||'',issuedByRole:getRoleLabel(currentAccount)};
      await ref.set(action);
      const actions=Object.assign({},target.disciplinaryActions||{}); actions[ref.key]=action;
      const changedTarget=Object.assign({},target,{disciplinaryActions:actions,updatedAt:now});
      teamUsersCache[uid]=changedTarget;
      refreshTeamUI(uid);
      const syncedTarget=await safeSyncEmployeeTelegram(uid,changedTarget,{showError:true});
      teamUsersCache[uid]=Object.assign({},changedTarget,syncedTarget);
      refreshTeamUI(uid);
      closeDisciplineOverlay();
    }catch(e){msg.className='hetk-user-editor-message show error';msg.textContent=friendlyAuthError(e);}finally{setBusy(btn,false);}
  }

  async function removeDisciplinaryAction(uid,actionId){
    const raw=teamUsersCache[uid]; if(!raw || !actionId) return;
    const target=Object.assign({uid},raw); if(!canManageDiscipline(target)) return;
    if(!confirm('Bu ogohlantirish/hayfsanni olib tashlaysizmi?')) return;
    try{
      await databaseRef.ref('users/'+uid+'/disciplinaryActions/'+actionId).remove();
      const actions=Object.assign({},target.disciplinaryActions||{}); delete actions[actionId];
      const changedTarget=Object.assign({},target,{disciplinaryActions:actions,updatedAt:Date.now()});
      teamUsersCache[uid]=changedTarget;
      refreshTeamUI(uid);
      const syncedTarget=await safeSyncEmployeeTelegram(uid,changedTarget,{showError:true});
      teamUsersCache[uid]=Object.assign({},changedTarget,syncedTarget);
      refreshTeamUI(uid);
    }catch(e){alert(friendlyAuthError(e));}
  }

  function normalizeWorkZoneName(value){
    let name=String(value || '').trim().replace(/\s+/g,' ');
    if(!name) return '';
    if(!/\bU\s*\/\s*J$/i.test(name)) name += ' U/J';
    return name.replace(/\s*U\s*\/\s*J$/i,' U/J');
  }

  function workZoneRoots(zone){
    return Object.keys((zone && zone.folders) || {}).filter(id => zone.folders[id]);
  }

  function workZoneType(zone){ return zone && zone.zoneType==='construction' ? 'construction' : 'standard'; }
  function workZoneTypeLabel(zone){ return workZoneType(zone)==='construction' ? 'Qurilish U/J' : 'Oddiy U/J'; }

  function workZoneAccessibleIds(zone){
    const set=new Set();
    workZoneRoots(zone).forEach(id => {
      if(!teamFoldersCache[id]) return;
      set.add(id);
      getChildrenFolderIds(id,teamFoldersCache).forEach(child => set.add(child));
    });
    return Array.from(set);
  }

  function canCurrentUserUseWorkZone(zone){
    if(!currentAccount || !zone || zone.active===false) return false;
    if(currentAccount.rootAccess || currentAccount.role==='super_admin' || currentAccount.role==='republic_tb_engineer') return true;
    if(currentAccount.workZoneId && currentAccount.workZoneId === zone.id) return true;
    const mine=new Set(getAccessibleFolderIds(currentAccount,teamFoldersCache));
    const roots=workZoneRoots(zone);
    return roots.length ? roots.every(id => mine.has(id)) : false;
  }

  function applyAvatar(container, photoData){
    if(!container) return;
    if(photoData){
      container.innerHTML = `<img src="${photoData}" alt="Profil rasmi" style="width:100%;height:100%;object-fit:cover;border-radius:50%;display:block;">`;
    }else{
      container.innerHTML = '<i class="fas fa-user"></i>';
    }
  }

  function noticeTime(value){
    const date=new Date(Number(value)||0);
    return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString('uz-UZ');
  }

  function noticeChanges(value){
    if(Array.isArray(value)) return value.filter(Boolean);
    return Object.keys(value || {}).sort((a,b)=>Number(a)-Number(b)).map(key=>value[key]).filter(Boolean);
  }

  function noticeStatusText(status){
    return ({pending:'Kutilmoqda',approved:'Tasdiqlandi',rejected:'Bekor qilindi',expired:'Muddati tugadi',processing:'Bajarilmoqda'})[status] || status || '';
  }

  function noticeIcon(notice){
    if(notice.kind==='approval') return 'fa-trash-alt';
    if(notice.action==='safety_update') return 'fa-id-badge';
    if(notice.action==='profile_data_updated') return 'fa-user-edit';
    if(String(notice.action||'').startsWith('safety_equipment')) return 'fa-shield-alt';
    if(notice.action==='create') return 'fa-plus-circle';
    if(notice.action==='comment') return 'fa-comment-dots';
    if(String(notice.action||'').startsWith('folder_')) return 'fa-folder';
    if(String(notice.action||'').startsWith('deletion_')) return 'fa-user-check';
    return 'fa-edit';
  }

  async function markNoticeRead(noticeId){
    if(!currentAccount || !noticeId) return;
    const notice=userNotificationsCache[noticeId];
    if(notice && notice.read) return;
    try{await databaseRef.ref(`UserNotifications/${currentAccount.uid}/${noticeId}/read`).set(true);}catch(_e){}
  }

  async function markAllNoticesRead(){
    if(!currentAccount) return;
    const updates={};
    Object.keys(userNotificationsCache).forEach(id=>{
      if(!userNotificationsCache[id].read) updates[`UserNotifications/${currentAccount.uid}/${id}/read`]=true;
    });
    if(Object.keys(updates).length) await databaseRef.ref().update(updates);
  }

  async function markAllMessagesRead(){
    if(!currentAccount) return;
    const updates={};
    Object.keys(userMessagesCache).forEach(id=>{
      const message=userMessagesCache[id];
      if(message && message.direction!=='sent' && !message.read) updates[`UserMessages/${currentAccount.uid}/${id}/read`]=true;
    });
    if(Object.keys(updates).length) await databaseRef.ref().update(updates);
  }

  function notificationPreferenceEnabled(kind){
    return notificationSettingsCache[kind] !== false;
  }

  async function toggleNotificationPreference(kind){
    if(!currentAccount || !['notifications','chats','approvals'].includes(kind)) return;
    if(notificationPreferenceEnabled(kind) && browserPushSupported() && Notification.permission==='default'){
      try{
        const enabled=await ensureBrowserPush(true);
        if(enabled){
          await databaseRef.ref(`UserNotificationSettings/${currentAccount.uid}/${kind}`).set(true);
          renderCommunicationPane();
        }
      }catch(error){alert(error.message || 'Brauzer bildirishnomasini yoqib bo‘lmadi.');}
      return;
    }
    const next=!notificationPreferenceEnabled(kind);
    try{
      if(next) await ensureBrowserPush(true);
      await databaseRef.ref(`UserNotificationSettings/${currentAccount.uid}/${kind}`).set(next);
    }catch(error){alert('Bildirishnoma holatini saqlab bo‘lmadi.');}
  }

  function updateOuterMessageBadge(){
    const badge=document.querySelector('.hetk-profile-tab[data-profile-tab="messages"] .hetk-profile-badge');
    const unreadNotices=Object.values(userNotificationsCache).filter(item=>item && !item.read).length;
    const unreadMessages=Object.values(userMessagesCache).filter(item=>item && item.direction!=='sent' && !item.read).length;
    const unread=unreadNotices+unreadMessages;
    document.dispatchEvent(new CustomEvent('hetk-notification-count-changed',{detail:{notifications:unreadNotices,messages:unreadMessages,total:unread}}));
    if(!badge) return;
    badge.textContent=unread>99 ? '99+' : String(unread);
    badge.hidden=unread===0;
    badge.style.display=unread===0 ? 'none' : '';
  }

  function communicationEmpty(icon,title,text){
    return `<div class="hetk-communication-empty"><i class="fas ${icon}"></i><h4>${escapeHtml(title)}</h4><p>${escapeHtml(text)}</p></div>`;
  }

  function renderNoticeCards(items,approvalMode){
    if(!items.length){
      return communicationEmpty(approvalMode?'fa-check-circle':'fa-bell-slash',approvalMode?'Tasdiqlash so‘rovi yo‘q':'Bildirishnoma yo‘q',approvalMode?'Yangi o‘chirish so‘rovlari shu yerda chiqadi.':'Hududingizdagi yangi o‘zgarishlar shu yerda chiqadi.');
    }
    return `<div class="hetk-notice-list">${items.map(notice=>{
      const changes=noticeChanges(notice.changes);
      const pending=notice.kind==='approval' && notice.status==='pending';
      const status=notice.status ? `<span class="hetk-notice-status ${escapeAttr(notice.status)}">${escapeHtml(noticeStatusText(notice.status))}</span>` : '';
      const changeHtml=changes.length ? `<div class="hetk-notice-changes">
        <div class="hetk-notice-changes-title"><i class="fas fa-exchange-alt"></i><span>Tahrirlangan joylar</span><b>${changes.length} ta</b></div>
        ${changes.map(change=>{
          const beforeValue=change.before===undefined || change.before===null || change.before==='' ? '—' : change.before;
          const afterValue=change.after===undefined || change.after===null || change.after==='' ? '—' : change.after;
          return `<div class="hetk-notice-change-field">
            <strong>${escapeHtml(change.label || 'O‘zgarish')}</strong>
            <div class="hetk-notice-change-values">
              <section><small>Tahrirdan oldin</small><del>${escapeHtml(beforeValue)}</del></section>
              <i class="fas fa-arrow-right"></i>
              <section><small>Tahrirdan keyin</small><ins>${escapeHtml(afterValue)}</ins></section>
            </div>
          </div>`;
        }).join('')}
      </div>` : '';
      const commentHtml=notice.commentText ? `<div class="hetk-notice-comment"><i class="far fa-comment-dots"></i><div><small>Yozilgan izoh</small><p>${escapeHtml(notice.commentText)}</p></div></div>` : '';
      const location=[notice.folderPath,notice.workZoneName].filter(Boolean).map(escapeHtml).join(' · ');
      return `<article class="hetk-notice-card ${notice.read?'':'unread'} ${pending?'approval-pending':''}" data-notice-id="${escapeAttr(notice.id || '')}">
        <div class="hetk-notice-icon"><i class="fas ${noticeIcon(notice)}"></i></div>
        <div class="hetk-notice-main">
          <div class="hetk-notice-title-row"><h4>${escapeHtml(notice.title || 'Bildirishnoma')}</h4>${status}</div>
          <div class="hetk-notice-meta"><span><i class="far fa-clock"></i> ${escapeHtml(noticeTime(notice.createdAt))}</span>${notice.actorRole?`<span>${escapeHtml(notice.actorRole)}</span>`:''}</div>
          ${location?`<div class="hetk-notice-location"><i class="fas fa-map-marker-alt"></i> ${location}</div>`:''}
          ${commentHtml}
          ${changeHtml}
          ${pending?`<div class="hetk-notice-due"><i class="fas fa-hourglass-half"></i> 3 ish kunlik muddat: ${escapeHtml(noticeTime(notice.dueAt))} gacha</div>
          <div class="hetk-notice-actions"><button type="button" class="approve" data-approve-request="${escapeAttr(notice.requestId || '')}"><i class="fas fa-check"></i> Tasdiqlash</button><button type="button" class="reject" data-reject-request="${escapeAttr(notice.requestId || '')}"><i class="fas fa-times"></i> Bekor qilish</button></div>`:''}
        </div>
      </article>`;
    }).join('')}</div>`;
  }

  function messageCategory(value){
    return ({normal:{label:'Oddiy xabar',icon:'fa-comment-alt'},news:{label:'Yangilik',icon:'fa-newspaper'},order:{label:'Buyruq',icon:'fa-file-signature'},fax:{label:'Faksogramma',icon:'fa-fax'}})[value] || {label:'Xabar',icon:'fa-envelope'};
  }

  function messageLevel(account){return Number((account && account.level) || roleDef(account && account.role).level || 0);}

  function messageAccountRoots(account){
    const roots=accountFolderRoots(account);
    if(account && account.workZoneId && teamWorkZonesCache[account.workZoneId]){
      workZoneRoots(teamWorkZonesCache[account.workZoneId]).forEach(id=>{if(!roots.includes(id)) roots.push(id);});
    }
    return roots;
  }

  function messageDistrictKeys(account){
    const keys=new Set();
    messageAccountRoots(account).forEach(rootId=>{
      let current=rootId,guard=0,found='';
      while(current && current!=='root' && teamFoldersCache[current] && guard<100){
        const name=String(teamFoldersCache[current].name || '').toLowerCase();
        if(!found && /(^|\s)(tet|tuman|shahar)(\s|$)|elektr.*tarmoq/.test(name)) found=current;
        current=teamFoldersCache[current].parentId;guard++;
      }
      if(found) keys.add(found);
    });
    return keys;
  }

  function messageAccountContains(sender,target){
    if(!sender || !target) return false;
    if(sender.rootAccess || sender.role==='super_admin') return true;
    if(target.rootAccess) return false;
    const allowed=new Set(getAccessibleFolderIds(sender,teamFoldersCache));
    const targetRoots=messageAccountRoots(target);
    return !!targetRoots.length && targetRoots.every(id=>allowed.has(id));
  }

  function messageSameTerritory(first,second){
    if(!first || !second) return false;
    if(first.uid===second.uid) return true;
    if(first.rootAccess || first.role==='super_admin') return true;
    if(second.rootAccess || second.role==='super_admin') return false;
    const a=messageDistrictKeys(first),b=messageDistrictKeys(second);
    if(a.size && b.size && Array.from(a).some(id=>b.has(id))) return true;
    return messageAccountContains(first,second) || messageAccountContains(second,first);
  }

  function canSendMassMessages(account){
    if(!account) return false;
    return account.role==='master' || MASS_MESSAGE_ROLES.has(account.role) || !!account.rootAccess;
  }

  function messageDirectCandidates(){
    if(!currentAccount) return [];
    return Object.keys(teamUsersCache).map(uid=>Object.assign({uid},teamUsersCache[uid] || {}))
      .filter(user=>user.uid!==currentAccount.uid && user.active!==false && canDirectMessageTarget(currentAccount,user))
      .sort((a,b)=>messageLevel(b)-messageLevel(a) || String(a.fullName||a.login||'').localeCompare(String(b.fullName||b.login||'')));
  }

  function messageBroadcastBaseRecipients(){
    if(!currentAccount || !canSendMassMessages(currentAccount)) return [];
    const myLevel=messageLevel(currentAccount);
    return Object.keys(teamUsersCache).map(uid=>Object.assign({uid},teamUsersCache[uid] || {}))
      .filter(user=>user.uid!==currentAccount.uid && user.active!==false)
      .filter(user=>currentAccount.role==='master'
        ? !!currentAccount.workZoneId && user.workZoneId===currentAccount.workZoneId && messageLevel(user)<myLevel
        : messageSameTerritory(currentAccount,user) && messageLevel(user)<myLevel);
  }

  function messageAvailableBroadcastRoles(){
    const found=new Set(messageBroadcastBaseRecipients().map(user=>user.role).filter(Boolean));
    return Array.from(found).sort((a,b)=>messageLevel({role:b})-messageLevel({role:a}) || roleDef(a).label.localeCompare(roleDef(b).label));
  }

  function messageSelectedRecipients(){
    if(messageComposeMode==='direct'){
      const raw=teamUsersCache[selectedMessageRecipientUid];
      if(!raw) return [];
      const user=Object.assign({uid:selectedMessageRecipientUid},raw);
      return user.active===false || !canDirectMessageTarget(currentAccount,user) ? [] : [user];
    }
    const base=messageBroadcastBaseRecipients();
    if(currentAccount && currentAccount.role==='master') return base;
    return base.filter(user=>selectedBroadcastRoles.has(user.role));
  }

  function messageFileUrl(fileId){
    return fileId ? `${TELEGRAM_WORKER_URL}/telegram/file?file_id=${encodeURIComponent(fileId)}` : '';
  }

  function isImageAttachment(file){
    if(!file) return false;
    const mime=String(file.mimeType || file.type || '').toLowerCase();
    const name=String(file.fileName || file.name || '').toLowerCase().split(/[?#]/)[0];
    return mime.startsWith('image/') || /\.(?:avif|bmp|gif|heic|heif|jpe?g|png|webp)$/.test(name);
  }

  function messageFilePreview(message){
    const file=message && message.file;
    if(!file || !file.fileId) return '';
    const url=messageFileUrl(file.fileId);
    if(isImageAttachment(file)) return `<div class="hetk-message-image"><a href="${escapeAttr(url)}" target="_blank" rel="noopener" title="Rasmni katta ochish"><img src="${escapeAttr(url)}" alt="${escapeAttr(file.fileName || 'Rasm')}"></a></div>`;
    return `<div class="hetk-message-document"><i class="fas fa-file-alt"></i><div><b>${escapeHtml(file.fileName || 'Fayl')}</b><small>${escapeHtml(file.mimeType || 'Fayl')}</small></div></div>`;
  }

  function renderMessageCard(message){
    const category=messageCategory(message.category);
    const received=message.direction!=='sent';
    const file=message.file && message.file.fileId;
    const ownMessage=message.direction==='sent' && currentAccount && message.senderUid===currentAccount.uid;
    const audience=message.recipientType==='broadcast' ? (message.recipientLabel || 'Ommaviy') : (received ? 'Sizga' : (message.recipientLabel || 'Yakka'));
    return `<article class="hetk-message-card ${received && !message.read?'unread':''}" data-message-id="${escapeAttr(message.id || '')}">
      <div class="hetk-message-card-head">
        <span class="hetk-message-kind ${escapeAttr(message.category || 'normal')}"><i class="fas ${category.icon}"></i>${escapeHtml(category.label)}</span>
        <span class="hetk-message-audience ${message.recipientType==='broadcast'?'mass':''}"><i class="fas ${message.recipientType==='broadcast'?'fa-bullhorn':'fa-user'}"></i>${escapeHtml(audience)}</span>
        ${message.editedAt?'<span class="hetk-message-edited">Tahrirlangan</span>':''}<time>${escapeHtml(noticeTime(message.createdAt))}</time>
      </div>
      <div class="hetk-message-sender"><b>${escapeHtml(message.senderName || 'Foydalanuvchi')}</b><span>${escapeHtml(message.senderRole || '')}</span></div>
      <h4>${escapeHtml(message.title || category.label)}</h4>
      ${message.text?`<p>${escapeHtml(message.text)}</p>`:''}
      ${messageFilePreview(message)}
      <div class="hetk-message-card-actions">
        ${file?`<button type="button" data-open-message-file="${escapeAttr(message.id || '')}"><i class="fas fa-download"></i> Ochish</button><button type="button" data-save-message-file="${escapeAttr(message.id || '')}"><i class="fas fa-folder-plus"></i> Fayllarga saqlash</button>`:''}
        ${ownMessage?`<span class="hetk-message-own-actions"><button type="button" data-edit-message="${escapeAttr(message.id || '')}" title="Xabarni tahrirlash"><i class="fas fa-pen"></i> Tahrirlash</button><button type="button" data-delete-message="${escapeAttr(message.id || '')}" title="Xabarni o‘chirish"><i class="fas fa-trash-alt"></i> O‘chirish</button></span>`:''}
      </div>
    </article>`;
  }

  function renderChatsDesign(){
    const canMass=canSendMassMessages(currentAccount);
    if(!canMass) messageComposeMode='direct';
    let editingMessage=editingMessageId ? userMessagesCache[editingMessageId] : null;
    if(editingMessageId && (!editingMessage || editingMessage.direction!=='sent' || !currentAccount || editingMessage.senderUid!==currentAccount.uid)){
      editingMessageId='';editingMessage=null;
    }
    const isEditing=!!editingMessage;
    const candidates=messageDirectCandidates();
    // V40: Never silently switch a private message to the first user after a refresh.
    if(selectedMessageRecipientUid && !candidates.some(user=>user.uid===selectedMessageRecipientUid)) selectedMessageRecipientUid='';
    const availableRoles=messageAvailableBroadcastRoles();
    Array.from(selectedBroadcastRoles).forEach(role=>{if(!availableRoles.includes(role)) selectedBroadcastRoles.delete(role);});
    const selectedRecipients=messageSelectedRecipients();
    const messages=Object.keys(userMessagesCache).map(id=>Object.assign({id},userMessagesCache[id] || {})).filter(message=>message.createdAt).sort((a,b)=>Number(b.createdAt||0)-Number(a.createdAt||0));
    const recipientList=candidates.length ? candidates.map(user=>`<button type="button" aria-pressed="${user.uid===selectedMessageRecipientUid?'true':'false'}" class="hetk-message-recipient ${user.uid===selectedMessageRecipientUid?'selected':''}" data-message-recipient="${escapeAttr(user.uid)}">
      <span><img src="${escapeAttr(accountAvatarUrl(user))}" alt=""></span><div><b>${escapeHtml(user.fullName || user.login || 'Hodim')}</b><small>${escapeHtml(getRoleLabel(user))}</small><em>${escapeHtml(user.workZoneName || user.region || '')}</em></div>
    </button>`).join('') : communicationEmpty('fa-user-slash','Hodim topilmadi','Siz bilan bir hududdagi faol hodimlar shu yerda chiqadi.');
    const rolePicker=currentAccount && currentAccount.role==='master'
      ? `<div class="hetk-message-mass-info"><i class="fas fa-hard-hat"></i><div><b>${escapeHtml(currentAccount.workZoneName || 'O‘z U/Jingiz')}</b><span>${selectedRecipients.length} nafar quyi hodimga yuboriladi.</span></div></div>`
      : `<div class="hetk-message-role-picker"><b>Qaysi lavozimlarga?</b>${availableRoles.length ? availableRoles.map(role=>`<label><input type="checkbox" data-message-role="${escapeAttr(role)}" ${selectedBroadcastRoles.has(role)?'checked':''}><span>${escapeHtml(roleDef(role).label)}</span><em>${messageBroadcastBaseRecipients().filter(user=>user.role===role).length}</em></label>`).join('') : '<p>Quyi lavozimdagi qabul qiluvchilar topilmadi.</p>'}</div>`;
    const selectedCategory=isEditing ? (editingMessage.category || 'normal') : 'normal';
    const categoryOptions=[['normal','Oddiy xabar'],['news','Yangilik'],['order','Buyruq'],['fax','Faksogramma']].map(option=>`<option value="${option[0]}" ${selectedCategory===option[0]?'selected':''}>${option[1]}</option>`).join('');
    const composer=messageComposerOpen ? `<div class="hetk-message-composer ${isEditing?'is-editing':''}" data-editing-message-id="${escapeAttr(editingMessageId||'')}">
          <div class="hetk-message-composer-head"><div><h4>${isEditing?'Xabarni tahrirlash':(messageComposeMode==='broadcast'?'Ommaviy xabar':'Yakka xabar')}</h4><p>${isEditing?'Qabul qiluvchilar o‘zgarmaydi. O‘zgarish hammaga bir vaqtda ko‘rinadi.':(messageComposeMode==='broadcast'?'Tanlangan lavozimlardagi hodimlarga yuboriladi.':'Bir hududdagi tanlangan hodimga yuboriladi.')}</p></div><span data-message-recipient-count>${isEditing?Number(editingMessage.recipientCount||0):selectedRecipients.length} qabul qiluvchi</span></div>
          ${!isEditing&&messageComposeMode==='direct'?`<div class="hetk-message-selected-recipient" data-message-selected-label><i class="fas fa-user-check"></i> Tanlangan qabul qiluvchi: <b>${escapeHtml(selectedRecipients[0]&&(selectedRecipients[0].fullName||selectedRecipients[0].login)||'Tanlanmagan')}</b></div>`:''}
          ${!isEditing && messageComposeMode==='broadcast'?rolePicker:''}
          <div class="hetk-message-form-grid"><label><span>Xabar turi</span><select id="hetk-message-category">${categoryOptions}</select></label><label><span>Sarlavha *</span><input id="hetk-message-title" maxlength="120" placeholder="Xabar sarlavhasi" value="${escapeAttr(isEditing?(editingMessage.title||''):'')}"></label></div>
          <label class="hetk-message-text"><span>Xabar matni</span><textarea id="hetk-message-text" maxlength="3000" rows="4" placeholder="Xabarni yozing...">${isEditing?escapeHtml(editingMessage.text||''):''}</textarea></label>
          <div class="hetk-message-attach-row">${isEditing?`<div class="hetk-message-edit-file"><i class="fas ${editingMessage.file&&editingMessage.file.fileId?'fa-paperclip':'fa-info-circle'}"></i><span>${editingMessage.file&&editingMessage.file.fileId?escapeHtml(editingMessage.file.fileName||'Biriktirilgan fayl o‘zgarmaydi.'):'Bu xabarda biriktirilgan fayl yo‘q.'}</span></div>`:`<label class="hetk-message-file-label"><input id="hetk-message-file" type="file" hidden><i class="fas fa-paperclip"></i><span id="hetk-message-file-name">Rasm yoki fayl biriktirish</span></label>`}<button type="button" id="hetk-message-send"><i class="fas ${isEditing?'fa-save':'fa-paper-plane'}"></i> ${isEditing?'O‘zgarishni saqlash':'Yuborish'}</button></div>
          <div id="hetk-message-status" class="hetk-message-status"></div>
          <div class="hetk-message-retention"><i class="fas fa-shield-alt"></i> ${isEditing?'Tahrir barcha qabul qiluvchilarda yangilanadi.':'Media va fayl Telegram kanalida saqlanadi. Xabar tizimda 1 yil turadi.'}</div>
        </div>` : '';
    return `<div class="hetk-chat-center ${messageComposerOpen?'composer-open':'composer-closed'} ${isEditing?'composer-editing':''}">
      ${messageComposerOpen&&!isEditing?`<aside class="hetk-message-people">
        <div class="hetk-message-mode-tabs"><button type="button" data-message-mode="direct" class="${messageComposeMode==='direct'?'active':''}"><i class="fas fa-user"></i> Yakka</button>${canMass?`<button type="button" data-message-mode="broadcast" class="${messageComposeMode==='broadcast'?'active':''}"><i class="fas fa-bullhorn"></i> Ommaviy</button>`:''}</div>
        ${messageComposeMode==='direct'?`<div class="hetk-chat-search"><i class="fas fa-search"></i><input id="hetk-message-person-search" placeholder="Hodimni qidirish..." value="${escapeAttr(messageRecipientSearchText)}"></div><div id="hetk-message-recipient-list" class="hetk-message-recipient-list">${recipientList}</div>`:`<div class="hetk-message-mass-aside"><i class="fas fa-users"></i><b>Ommaviy yuborish</b><p>Faqat o‘zingizga qarashli hudud va quyi lavozimlar.</p><strong>${selectedRecipients.length} qabul qiluvchi</strong></div>`}
      </aside>`:''}
      <section class="hetk-message-main">
        <div class="hetk-message-compose-toolbar"><div><h4>Xabarlar</h4><p>Qabul qilingan va yuborilgan xabarlar.</p></div><button type="button" data-toggle-message-composer class="${messageComposerOpen?'close':''}"><i class="fas ${messageComposerOpen?'fa-times':'fa-plus'}"></i> ${messageComposerOpen?'Panelni yopish':'Yangi xabar yozish'}</button></div>
        ${composer}
        <div class="hetk-message-inbox-head"><span>${messages.length} ta xabar</span></div>
        <div class="hetk-message-inbox">${messages.length ? messages.map(renderMessageCard).join('') : communicationEmpty('fa-inbox','Xabarlar yo‘q','Yangi xabarlar shu yerda chiqadi.')}</div>
      </section>
    </div>`;
  }

  function setMessageStatus(type,text){
    const el=byId('hetk-message-status');
    if(!el) return;
    el.className='hetk-message-status'+(type?' '+type:'');
    el.textContent=text || '';
  }

  function buildMessageTelegramCaption(meta){
    const category=messageCategory(meta.category);
    return [`📨 HETK · ${category.label}`,`👤 ${meta.senderName}`,`📌 ${meta.title}`,meta.text?`📝 ${meta.text}`:''].filter(Boolean).join('\n').slice(0,1000);
  }

  async function uploadMessageAttachment(file,meta){
    if(!file) return null;
    if(file.size>MESSAGE_MAX_FILE_BYTES) throw new Error('Fayl hajmi 20 MB dan oshmasin.');
    const mediaType=isImageAttachment(file) ? 'image' : 'document';
    const sendAsPhoto=mediaType==='image' && file.size<=10*1024*1024;
    const method=sendAsPhoto ? 'sendPhoto' : 'sendDocument';
    const field=sendAsPhoto ? 'photo' : 'document';
    const caption=buildMessageTelegramCaption(meta);
    const form=new FormData();
    form.append(field,file,file.name || (mediaType==='image'?'image.jpg':'file'));
    form.append('caption',caption);
    const result=await messageTelegramFetch(method,form,true);
    let fileObject=null;
    if(sendAsPhoto && result.result && Array.isArray(result.result.photo)) fileObject=result.result.photo[result.result.photo.length-1];
    if(!sendAsPhoto && result.result) fileObject=result.result.document;
    if(!fileObject || !fileObject.file_id) throw new Error('Telegram fayl identifikatorini qaytarmadi.');
    return {
      fileId:fileObject.file_id,fileUniqueId:fileObject.file_unique_id || '',
      telegramMessageId:result.result.message_id || null,mediaType,
      fileName:file.name || (mediaType==='image'?'Rasm':'Fayl'),mimeType:file.type || fileObject.mime_type || '',
      fileSize:Number(file.size || fileObject.file_size || 0)
    };
  }

  async function sendInternalMessage(){
    if(!currentAccount || !databaseRef) return;
    const button=byId('hetk-message-send');
    const title=String((byId('hetk-message-title')||{}).value || '').trim();
    const textValue=String((byId('hetk-message-text')||{}).value || '').trim();
    const category=String((byId('hetk-message-category')||{}).value || 'normal');
    const fileInput=byId('hetk-message-file');
    const file=fileInput && fileInput.files ? fileInput.files[0] : null;
    const recipients=messageSelectedRecipients();
    if(title.length<3) return setMessageStatus('error','Sarlavhani kiriting.');
    if(!textValue && !file) return setMessageStatus('error','Xabar matni yoki fayl kiriting.');
    if(!recipients.length) return setMessageStatus('error','Qabul qiluvchini tanlang.');
    if(messageComposeMode==='direct' && recipients.length!==1)return setMessageStatus('error','Yakka xabarda faqat bitta hodim tanlanishi mumkin.');
    if(messageComposeMode==='broadcast' && !canSendMassMessages(currentAccount)) return setMessageStatus('error','Ommaviy xabar yuborishga ruxsatingiz yo‘q.');
    setBusy(button,true,'Yuborilmoqda...');
    setMessageStatus('loading',file?'Fayl Telegram kanaliga yuklanmoqda...':'Xabar yuborilmoqda...');
    try{
      const now=Date.now();
      const senderName=currentAccount.fullName || currentAccount.login || 'Foydalanuvchi';
      const senderRole=getRoleLabel(currentAccount);
      const uploadedFile=await uploadMessageAttachment(file,{category,title,text:textValue,senderName});
      const ref=databaseRef.ref('Messages').push();
      const recipientMap={};recipients.forEach(user=>recipientMap[user.uid]=true);
      const recipientLabel=messageComposeMode==='broadcast'
        ? (currentAccount.role==='master' ? (currentAccount.workZoneName || 'O‘z U/J hodimlari') : Array.from(selectedBroadcastRoles).map(role=>roleDef(role).label).join(', '))
        : (recipients[0].fullName || recipients[0].login || 'Hodim');
      const base={
        id:ref.key,senderUid:currentAccount.uid,senderName,senderRole,senderLevel:messageLevel(currentAccount),
        category,title,text:textValue,recipientType:messageComposeMode==='broadcast'?'broadcast':'direct',
        recipientLabel,recipientCount:recipients.length,file:uploadedFile || null,
        createdAt:now,expiresAt:now+MESSAGE_LIFETIME_MS
      };
      const updates={};
      updates[`Messages/${ref.key}`]=Object.assign({},base,{recipients:recipientMap});
      recipients.forEach(user=>{updates[`UserMessages/${user.uid}/${ref.key}`]=Object.assign({},base,{direction:'received',read:false});});
      updates[`UserMessages/${currentAccount.uid}/${ref.key}`]=Object.assign({},base,{direction:'sent',read:true});
      await databaseRef.ref().update(updates);
      const pushResult=await safeSendBrowserPush(
        recipients.map(user=>user.uid),'chats',senderName,
        `${title}${textValue ? ': '+shortText(textValue,180) : uploadedFile ? ': Fayl biriktirildi' : ''}`,
        {messageId:ref.key,category}
      );
      if(pushResult && pushResult.error) alert(`Xabar saqlandi, lekin brauzer bildirishnomasi yuborilmadi:\n${pushResult.message}`);
      messageComposerOpen=false;editingMessageId='';
      renderCommunicationContent();
    }catch(error){
      setMessageStatus('error',error.message || 'Xabar yuborilmadi.');
    }finally{setBusy(button,false);}
  }

  function beginEditInternalMessage(messageId){
    const message=userMessagesCache[messageId];
    if(!message || message.direction!=='sent' || !currentAccount || message.senderUid!==currentAccount.uid) return;
    editingMessageId=messageId;messageComposerOpen=true;
    renderCommunicationContent();
  }

  async function updateInternalMessage(){
    if(!currentAccount || !editingMessageId) return;
    const button=byId('hetk-message-send');
    const title=String((byId('hetk-message-title')||{}).value || '').trim();
    const textValue=String((byId('hetk-message-text')||{}).value || '').trim();
    const category=String((byId('hetk-message-category')||{}).value || 'normal');
    const localMessage=userMessagesCache[editingMessageId];
    if(!localMessage || localMessage.direction!=='sent' || localMessage.senderUid!==currentAccount.uid) return setMessageStatus('error','Bu xabarni tahrirlash mumkin emas.');
    if(title.length<3) return setMessageStatus('error','Sarlavhani kiriting.');
    if(!textValue && !(localMessage.file&&localMessage.file.fileId)) return setMessageStatus('error','Xabar matnini kiriting.');
    setBusy(button,true,'Saqlanmoqda...');setMessageStatus('loading','O‘zgarishlar saqlanmoqda...');
    try{
      const snapshot=await databaseRef.ref(`Messages/${editingMessageId}`).once('value');
      const canonical=snapshot.val() || {};
      if(!canonical.senderUid || canonical.senderUid!==currentAccount.uid || canonical.deleted) throw new Error('Bu xabarni tahrirlash mumkin emas.');
      const now=Date.now();
      if(canonical.file&&canonical.file.telegramMessageId){
        await messageTelegramFetch('editMessageCaption',{
          message_id:canonical.file.telegramMessageId,
          caption:buildMessageTelegramCaption({category,title,text:textValue,senderName:canonical.senderName || currentAccount.fullName || currentAccount.login || 'Foydalanuvchi'})
        },false);
      }
      const updates={};
      const fields={category,title,text:textValue,editedAt:now,editedByUid:currentAccount.uid};
      Object.keys(fields).forEach(key=>{updates[`Messages/${editingMessageId}/${key}`]=fields[key];});
      const recipientUids=Object.keys(canonical.recipients || {}).filter(uid=>canonical.recipients[uid]);
      recipientUids.concat([currentAccount.uid]).forEach(uid=>{
        Object.keys(fields).forEach(key=>{updates[`UserMessages/${uid}/${editingMessageId}/${key}`]=fields[key];});
      });
      await databaseRef.ref().update(updates);
      editingMessageId='';messageComposerOpen=false;
      renderCommunicationContent();
    }catch(error){setMessageStatus('error',error.message || 'Xabar tahrirlanmadi.');}
    finally{setBusy(button,false);}
  }

  async function deleteInternalMessage(messageId){
    const message=userMessagesCache[messageId];
    if(!message || message.direction!=='sent' || !currentAccount || message.senderUid!==currentAccount.uid) return;
    if(!confirm('Xabar barcha qabul qiluvchilarning ro‘yxatidan o‘chirilsinmi? Telegramdagi arxiv fayli saqlanib qoladi.')) return;
    try{
      const snapshot=await databaseRef.ref(`Messages/${messageId}`).once('value');
      const canonical=snapshot.val() || {};
      if(!canonical.senderUid || canonical.senderUid!==currentAccount.uid || canonical.deleted) throw new Error('Xabar avval o‘chirilgan yoki uni o‘chirishga ruxsat yo‘q.');
      const updates={};
      Object.keys(canonical.recipients || {}).filter(uid=>canonical.recipients[uid]).forEach(uid=>{updates[`UserMessages/${uid}/${messageId}`]=null;});
      updates[`UserMessages/${currentAccount.uid}/${messageId}`]=null;
      updates[`Messages/${messageId}/deleted`]=true;
      updates[`Messages/${messageId}/deletedAt`]=Date.now();
      updates[`Messages/${messageId}/deletedByUid`]=currentAccount.uid;
      await databaseRef.ref().update(updates);
      if(editingMessageId===messageId){editingMessageId='';messageComposerOpen=false;}
      renderCommunicationContent();
    }catch(error){alert(error.message || 'Xabarni o‘chirib bo‘lmadi.');}
  }

  async function markInternalMessageRead(messageId){
    if(!currentAccount || !messageId) return;
    const message=userMessagesCache[messageId];
    if(!message || message.read || message.direction==='sent') return;
    try{await databaseRef.ref(`UserMessages/${currentAccount.uid}/${messageId}/read`).set(true);}catch(_e){}
  }

  async function saveMessageFile(messageId){
    if(!currentAccount || !messageId) return;
    const message=userMessagesCache[messageId];
    if(!message || !message.file || !message.file.fileId) return;
    const saved=Object.assign({},message.file,{
      id:messageId,messageId,title:message.title || message.file.fileName || 'Fayl',category:message.category || 'normal',
      senderUid:message.senderUid || '',senderName:message.senderName || '',senderRole:message.senderRole || '',
      messageCreatedAt:message.createdAt || Date.now(),savedAt:Date.now()
    });
    try{
      await databaseRef.ref(`UserSavedFiles/${currentAccount.uid}/${messageId}`).set(saved);
      setMessageStatus('success','Fayl “Fayllar” menyusiga saqlandi.');
    }catch(error){setMessageStatus('error','Faylni saqlab bo‘lmadi.');}
  }

  function openStoredMessageFile(messageId){
    const message=userMessagesCache[messageId] || savedFilesCache[messageId];
    const file=message && (message.file || message);
    if(file && file.fileId) window.open(messageFileUrl(file.fileId),'_blank','noopener');
  }

  function bindChatsDesign(){
    const content=byId('hetk-communication-content');
    if(!content) return;
    content.querySelectorAll('[data-toggle-message-composer]').forEach(button=>button.addEventListener('click',()=>{
      if(messageComposerOpen){messageComposerOpen=false;editingMessageId='';}
      else messageComposerOpen=true;
      renderCommunicationContent();
    }));
    content.querySelectorAll('[data-message-mode]').forEach(button=>button.addEventListener('click',()=>{
      messageComposeMode=button.dataset.messageMode==='broadcast'?'broadcast':'direct';
      renderCommunicationContent();
    }));
    const applyRecipientSearch=()=>{
      const q=messageRecipientSearchText.trim().toLocaleLowerCase('uz');
      content.querySelectorAll('[data-message-recipient]').forEach(button=>{
        button.style.display=!q||button.textContent.toLocaleLowerCase('uz').includes(q)?'':'none';
      });
    };
    content.querySelectorAll('[data-message-recipient]').forEach(button=>button.addEventListener('click',()=>{
      const target=button.dataset.messageRecipient;
      if(!target||!teamUsersCache[target])return;
      selectedMessageRecipientUid=target;
      // Keep the search field, scroll position and draft unchanged.
      content.querySelectorAll('[data-message-recipient]').forEach(row=>{
        const selected=row.dataset.messageRecipient===target;
        row.classList.toggle('selected',selected);
        row.setAttribute('aria-pressed',selected?'true':'false');
      });
      const label=content.querySelector('[data-message-selected-label] b');
      const selectedUser=teamUsersCache[target];
      if(label)label.textContent=selectedUser.fullName||selectedUser.login||'Hodim';
      const count=content.querySelector('[data-message-recipient-count]');
      if(count)count.textContent='1 qabul qiluvchi';
    }));
    const search=byId('hetk-message-person-search');
    if(search) {search.addEventListener('input',()=>{
      messageRecipientSearchText=search.value;
      applyRecipientSearch();
    });applyRecipientSearch();}
    content.querySelectorAll('[data-message-role]').forEach(input=>input.addEventListener('change',()=>{
      if(input.checked) selectedBroadcastRoles.add(input.dataset.messageRole); else selectedBroadcastRoles.delete(input.dataset.messageRole);
      renderCommunicationContent();
    }));
    const file=byId('hetk-message-file');
    if(file) file.addEventListener('change',()=>{
      const selected=file.files && file.files[0];
      const name=byId('hetk-message-file-name');
      if(name) name.textContent=selected ? `${selected.name} · ${Math.max(1,Math.round(selected.size/1024))} KB` : 'Rasm yoki fayl biriktirish';
    });
    const send=byId('hetk-message-send');if(send) send.addEventListener('click',()=>editingMessageId?updateInternalMessage():sendInternalMessage());
    content.querySelectorAll('[data-message-id]').forEach(card=>card.addEventListener('click',()=>markInternalMessageRead(card.dataset.messageId)));
    content.querySelectorAll('[data-open-message-file]').forEach(button=>button.addEventListener('click',event=>{event.stopPropagation();openStoredMessageFile(button.dataset.openMessageFile);}));
    content.querySelectorAll('[data-save-message-file]').forEach(button=>button.addEventListener('click',event=>{event.stopPropagation();saveMessageFile(button.dataset.saveMessageFile);}));
    content.querySelectorAll('[data-edit-message]').forEach(button=>button.addEventListener('click',event=>{event.stopPropagation();beginEditInternalMessage(button.dataset.editMessage);}));
    content.querySelectorAll('[data-delete-message]').forEach(button=>button.addEventListener('click',event=>{event.stopPropagation();deleteInternalMessage(button.dataset.deleteMessage);}));
  }

  function renderSavedFilesPane(){
    const pane=document.querySelector('[data-profile-pane="files"]');
    if(!pane) return;
    const files=Object.keys(savedFilesCache).map(id=>Object.assign({id},savedFilesCache[id] || {})).filter(file=>file.fileId).sort((a,b)=>Number(b.savedAt||0)-Number(a.savedAt||0));
    pane.innerHTML=`<div class="hetk-files-wrap">
      <div class="hetk-files-head"><div><h3><i class="fas fa-folder-open"></i> Saqlangan fayllar</h3><p>Xabarlardan saqlangan buyruq, faksogramma, yangilik va boshqa fayllar.</p></div><span>${files.length} ta</span></div>
      <div class="hetk-files-grid">${files.length ? files.map(file=>{
        const category=messageCategory(file.category);
        const imageFile=isImageAttachment(file);
        return `<article class="hetk-saved-file-card"><div class="hetk-saved-file-icon ${imageFile?'image':'document'}">${imageFile?`<img src="${escapeAttr(messageFileUrl(file.fileId))}" alt="">`:`<i class="fas fa-file-alt"></i>`}</div><div class="hetk-saved-file-main"><span><i class="fas ${category.icon}"></i>${escapeHtml(category.label)}</span><h4>${escapeHtml(file.title || file.fileName || 'Fayl')}</h4><p>${escapeHtml(file.senderName || '')}${file.senderRole?' · '+escapeHtml(file.senderRole):''}</p><small>Saqlangan: ${escapeHtml(noticeTime(file.savedAt))}</small></div><div class="hetk-saved-file-actions"><button type="button" data-open-saved-file="${escapeAttr(file.id)}" title="Ochish"><i class="fas fa-download"></i></button><button type="button" data-remove-saved-file="${escapeAttr(file.id)}" title="Ro‘yxatdan olib tashlash"><i class="fas fa-trash-alt"></i></button></div></article>`;
      }).join('') : communicationEmpty('fa-folder-open','Saqlangan fayl yo‘q','Xabardagi “Fayllarga saqlash” tugmasi orqali kerakli faylni shu yerga qo‘shing.')}</div>
    </div>`;
    pane.querySelectorAll('[data-open-saved-file]').forEach(button=>button.addEventListener('click',()=>openStoredMessageFile(button.dataset.openSavedFile)));
    pane.querySelectorAll('[data-remove-saved-file]').forEach(button=>button.addEventListener('click',async()=>{
      if(!confirm('Fayl “Fayllar” ro‘yxatidan olib tashlansinmi? Telegramdagi asl fayl o‘chmaydi.')) return;
      await databaseRef.ref(`UserSavedFiles/${currentAccount.uid}/${button.dataset.removeSavedFile}`).remove();
    }));
  }

  function renderCommunicationContent(){
    const content=byId('hetk-communication-content');
    if(!content) return;
    const oldRecipientList=content.querySelector('#hetk-message-recipient-list');
    const recipientScrollTop=oldRecipientList?oldRecipientList.scrollTop:0;
    const oldComposer=content.querySelector('.hetk-message-composer');
    const composerDraft=oldComposer&&messageComposerOpen&&oldComposer.dataset.editingMessageId===(editingMessageId||'')?{
      title:(oldComposer.querySelector('#hetk-message-title')||{}).value,
      text:(oldComposer.querySelector('#hetk-message-text')||{}).value,
      category:(oldComposer.querySelector('#hetk-message-category')||{}).value
    }:null;
    const items=Object.keys(userNotificationsCache).map(id=>Object.assign({id},userNotificationsCache[id]||{})).sort((a,b)=>Number(b.createdAt||0)-Number(a.createdAt||0));
    if(communicationTab==='chats') content.innerHTML=renderChatsDesign();
    else if(communicationTab==='approvals') content.innerHTML=renderNoticeCards(items.filter(item=>item.kind==='approval'),true);
    else content.innerHTML=renderNoticeCards(items.filter(item=>item.kind!=='approval'),false);

    if(communicationTab==='chats'){
      bindChatsDesign();
      const newRecipientList=content.querySelector('#hetk-message-recipient-list');
      if(newRecipientList)newRecipientList.scrollTop=recipientScrollTop;
      if(composerDraft){
        const title=content.querySelector('#hetk-message-title');if(title&&composerDraft.title!==undefined)title.value=composerDraft.title;
        const text=content.querySelector('#hetk-message-text');if(text&&composerDraft.text!==undefined)text.value=composerDraft.text;
        const category=content.querySelector('#hetk-message-category');if(category&&composerDraft.category!==undefined)category.value=composerDraft.category;
      }
    }

    content.querySelectorAll('[data-notice-id]').forEach(card=>card.addEventListener('click',()=>markNoticeRead(card.dataset.noticeId)));
    content.querySelectorAll('[data-approve-request],[data-reject-request]').forEach(button=>button.addEventListener('click',async event=>{
      event.stopPropagation();
      const requestId=button.dataset.approveRequest || button.dataset.rejectRequest;
      const action=button.dataset.approveRequest ? 'approve' : 'reject';
      if(!requestId || !window.HETKElementActions || typeof window.HETKElementActions.resolveDeletionRequest!=='function') return alert('Element tasdiqlash moduli yuklanmadi. Sahifani yangilang.');
      const question=action==='approve' ? 'Elementni o‘chirishni tasdiqlaysizmi?' : 'O‘chirishni bekor qilib, elementni saqlab qolasizmi?';
      if(!confirm(question)) return;
      button.disabled=true;
      try{await window.HETKElementActions.resolveDeletionRequest(requestId,action);}catch(error){alert(error.message || 'So‘rov bajarilmadi.');button.disabled=false;}
    }));
  }

  function renderCommunicationPane(){
    const pane=document.querySelector('[data-profile-pane="messages"]');
    if(!pane) return;
    const items=Object.values(userNotificationsCache).filter(Boolean);
    const noticeCount=items.filter(item=>item.kind!=='approval' && !item.read).length;
    const approvalCount=items.filter(item=>item.kind==='approval' && item.status==='pending').length;
    const messageCount=Object.values(userMessagesCache).filter(item=>item && item.direction!=='sent' && !item.read).length;
    const communicationTabItem=(kind,icon,label,count)=>{
      const preferenceOn=notificationPreferenceEnabled(kind);
      const browserReady=browserPushSupported() && Notification.permission==='granted';
      const toggleTitle=preferenceOn
        ? (browserReady?'Bildirishnomani o‘chirish':'Bosib brauzer bildirishnomasini yoqing')
        : 'Bildirishnomani yoqish';
      return `<div class="hetk-communication-tab-item ${communicationTab===kind?'active':''}"><button type="button" class="hetk-communication-tab-main" data-communication-tab="${kind}"><i class="fas ${icon}"></i><span>${label}</span>${count?`<b>${count}</b>`:''}</button><button type="button" class="hetk-notification-toggle ${preferenceOn?'':'muted'}" data-notification-toggle="${kind}" title="${toggleTitle}"><i class="fas fa-bell"></i><em></em></button></div>`;
    };
    pane.innerHTML=`<div class="hetk-communication-wrap">
      <div class="hetk-communication-head"><div><h3>Xabarlar markazi</h3><p>Hududdagi o‘zgarishlar, tasdiqlashlar va shaxsiy yozishmalar.</p></div><button type="button" id="hetk-notices-read-all"><i class="fas fa-check-double"></i> Barchasini o‘qildi qilish</button></div>
      <div class="hetk-communication-tabs">
        ${communicationTabItem('notifications','fa-bell','Bildirishnomalar',noticeCount)}
        ${communicationTabItem('chats','fa-comment-alt','Xabarlar',messageCount)}
        ${communicationTabItem('approvals','fa-user-check','Tasdiqlashlar',approvalCount)}
      </div>
      <div id="hetk-communication-content" class="hetk-communication-content"></div>
    </div>`;
    pane.querySelectorAll('[data-communication-tab]').forEach(button=>button.addEventListener('click',()=>{
      communicationTab=button.dataset.communicationTab;
      if(communicationTab!=='chats'){messageComposerOpen=false;editingMessageId='';}
      renderCommunicationPane();
    }));
    pane.querySelectorAll('[data-notification-toggle]').forEach(button=>button.addEventListener('click',()=>toggleNotificationPreference(button.dataset.notificationToggle)));
    const readAll=byId('hetk-notices-read-all');if(readAll) readAll.addEventListener('click',()=>communicationTab==='chats'?markAllMessagesRead():markAllNoticesRead());
    renderCommunicationContent();
    updateOuterMessageBadge();
  }

  async function pruneUserNotifications(uid){
    if(!uid || !databaseRef) return;
    try{
      const snap=await databaseRef.ref(`UserNotifications/${uid}`).once('value');
      const notices=snap.val() || {};
      const now=Date.now(),updates={};
      Object.keys(notices).forEach(id=>{
        const notice=notices[id] || {};
        if((Number(notice.expiresAt)||Number(notice.createdAt||0)+30*24*60*60*1000)<now) updates[`UserNotifications/${uid}/${id}`]=null;
      });
      if(Object.keys(updates).length) await databaseRef.ref().update(updates);
    }catch(_e){}
  }

  function stopUserNotifications(){
    if(userNotificationsRef) userNotificationsRef.off('value');
    userNotificationsRef=null;userNotificationsUid='';userNotificationsCache={};
    if(notificationsCleanupTimer){clearInterval(notificationsCleanupTimer);notificationsCleanupTimer=null;}
    updateOuterMessageBadge();
  }

  async function startUserNotifications(uid){
    if(!uid || !databaseRef) return;
    if(userNotificationsRef && userNotificationsUid===uid) return;
    stopUserNotifications();
    userNotificationsUid=uid;
    await pruneUserNotifications(uid);
    userNotificationsRef=databaseRef.ref(`UserNotifications/${uid}`);
    userNotificationsRef.on('value',snap=>{
      userNotificationsCache=snap.val() || {};
      if(isProfilePaneActive('messages')) renderCommunicationPane();
      updateOuterMessageBadge();
    });
    notificationsCleanupTimer=setInterval(()=>pruneUserNotifications(uid),6*60*60*1000);
  }

  function stopNotificationSettings(){
    if(notificationSettingsRef) notificationSettingsRef.off('value');
    notificationSettingsRef=null;notificationSettingsUid='';notificationSettingsCache={};
  }

  function startNotificationSettings(uid){
    if(!uid || !databaseRef) return;
    if(notificationSettingsRef && notificationSettingsUid===uid) return;
    stopNotificationSettings();notificationSettingsUid=uid;
    notificationSettingsRef=databaseRef.ref(`UserNotificationSettings/${uid}`);
    notificationSettingsRef.on('value',snapshot=>{
      notificationSettingsCache=snapshot.val() || {};
      if(isProfilePaneActive('messages')) renderCommunicationPane();
      if(browserPushSupported() && Notification.permission==='granted') ensureBrowserPush(false).catch(()=>{});
    });
  }

  async function pruneUserMessages(uid){
    if(!uid || !databaseRef) return;
    try{
      const [messagesSnap,filesSnap]=await Promise.all([
        databaseRef.ref(`UserMessages/${uid}`).once('value'),
        databaseRef.ref(`UserSavedFiles/${uid}`).once('value')
      ]);
      const now=Date.now(),updates={};
      const messages=messagesSnap.val() || {},files=filesSnap.val() || {};
      Object.keys(messages).forEach(id=>{
        const item=messages[id] || {};
        if((Number(item.expiresAt)||Number(item.createdAt||0)+MESSAGE_LIFETIME_MS)<now){
          updates[`UserMessages/${uid}/${id}`]=null;
          updates[`Messages/${id}`]=null;
        }
      });
      Object.keys(files).forEach(id=>{
        const item=files[id] || {};
        if(Number(item.expiresAt)>0 && Number(item.expiresAt)<now) updates[`UserSavedFiles/${uid}/${id}`]=null;
      });
      if(Object.keys(updates).length) await databaseRef.ref().update(updates);
    }catch(_e){}
  }

  function stopUserMessages(){
    if(userMessagesRef) userMessagesRef.off('value');
    if(savedFilesRef) savedFilesRef.off('value');
    userMessagesRef=null;userMessagesUid='';userMessagesCache={};
    savedFilesRef=null;savedFilesUid='';savedFilesCache={};
    messageComposerOpen=false;editingMessageId='';
    if(messagesCleanupTimer){clearInterval(messagesCleanupTimer);messagesCleanupTimer=null;}
    updateOuterMessageBadge();
  }

  async function startUserMessages(uid){
    if(!uid || !databaseRef) return;
    if(userMessagesRef && userMessagesUid===uid) return;
    stopUserMessages();
    userMessagesUid=uid;savedFilesUid=uid;
    await pruneUserMessages(uid);
    userMessagesRef=databaseRef.ref(`UserMessages/${uid}`);
    savedFilesRef=databaseRef.ref(`UserSavedFiles/${uid}`);
    userMessagesRef.on('value',snap=>{
      userMessagesCache=snap.val() || {};
      if(isProfilePaneActive('messages')) renderCommunicationPane();
      updateOuterMessageBadge();
    });
    savedFilesRef.on('value',snap=>{
      savedFilesCache=snap.val() || {};
      if(isProfilePaneActive('files')) renderSavedFilesPane();
    });
    messagesCleanupTimer=setInterval(()=>pruneUserMessages(uid),6*60*60*1000);
  }

  function createClientId(prefix){
    const raw=(window.crypto && typeof window.crypto.randomUUID==='function')
      ? window.crypto.randomUUID()
      : `${Date.now()}_${Math.random().toString(36).slice(2)}`;
    return `${prefix || 'id'}_${raw}`.replace(/[^a-zA-Z0-9_-]/g,'_').slice(0,100);
  }

  function loginDeviceId(){
    const key='hetk_device_id';
    let value='';
    try{value=localStorage.getItem(key) || '';}catch(_e){}
    if(!value){
      value=pushDeviceId() || createClientId('device');
      try{localStorage.setItem(key,value);}catch(_e){}
    }
    return String(value).replace(/[^a-zA-Z0-9_-]/g,'_').slice(0,100);
  }

  function detectLoginDevice(){
    const ua=String(navigator.userAgent || '');
    let browser='Brauzer';
    if(/Edg\//i.test(ua)) browser='Microsoft Edge';
    else if(/OPR\//i.test(ua)) browser='Opera';
    else if(/Firefox\//i.test(ua)) browser='Firefox';
    else if(/Chrome\//i.test(ua) || /CriOS\//i.test(ua)) browser='Google Chrome';
    else if(/Safari\//i.test(ua)) browser='Safari';
    let os='Noma’lum tizim';
    if(/Android/i.test(ua)) os='Android';
    else if(/iPhone|iPad|iPod/i.test(ua)) os='iOS';
    else if(/Windows/i.test(ua)) os='Windows';
    else if(/Mac OS X/i.test(ua)) os='macOS';
    else if(/Linux/i.test(ua)) os='Linux';
    let deviceType='Kompyuter';
    if(/iPad|Tablet/i.test(ua)) deviceType='Planshet';
    else if(/Mobi|Android|iPhone|iPod/i.test(ua)) deviceType='Telefon';
    return {
      deviceId:loginDeviceId(),deviceType,browser,os,
      screenSize:(window.screen && window.screen.width) ? `${window.screen.width}×${window.screen.height}` : '—',
      language:String(navigator.language || '').slice(0,20),
      clientTimezone:(Intl.DateTimeFormat().resolvedOptions().timeZone || '').slice(0,80)
    };
  }

  async function sessionWorkerRequest(path,options){
    options=options || {};
    if(!auth || !auth.currentUser) throw new Error('AUTH_REQUIRED');
    async function send(forceRefresh){
      const token=await auth.currentUser.getIdToken(!!forceRefresh);
      loginSessionToken=token;
      const init={
        method:options.method || 'POST',
        headers:{'Authorization':'Bearer '+token,'Content-Type':'application/json'}
      };
      if(options.body!==undefined) init.body=JSON.stringify(options.body || {});
      const response=await fetch(`${SESSION_WORKER_URL}${path}`,init);
      return {response,token};
    }
    let sent=await send(false);
    if(sent.response.status===401) sent=await send(true);
    let result={};
    try{result=await sent.response.json();}catch(_e){}
    if(!sent.response.ok || !result.ok) throw new Error(result.error || 'Kirish nazorati xizmati javob bermadi.');
    return result;
  }

  async function sendLoginHeartbeat(state){
    if(!loginSessionId || !auth || !auth.currentUser) return;
    try{
      await sessionWorkerRequest('/session/heartbeat',{body:{sessionId:loginSessionId,state:state || (document.hidden ? 'away' : 'online')}});
    }catch(error){console.warn('HETK login heartbeat:',error && error.message ? error.message : error);}
  }

  function requestPreciseLoginLocation(targetSessionId){
    if(!targetSessionId || !navigator.geolocation){
      if(targetSessionId) sessionWorkerRequest('/session/location',{body:{sessionId:targetSessionId,status:'unavailable'}}).catch(()=>null);
      return;
    }
    navigator.geolocation.getCurrentPosition(position=>{
      const coords=position && position.coords;
      if(!coords) return;
      sessionWorkerRequest('/session/location',{body:{
        sessionId:targetSessionId,status:'granted',
        latitude:Number(coords.latitude),longitude:Number(coords.longitude),
        accuracy:Math.max(0,Math.round(Number(coords.accuracy || 0))),capturedAt:Date.now()
      }}).catch(error=>console.warn('HETK GPS:',error && error.message ? error.message : error));
    },error=>{
      const status=error && error.code===1 ? 'denied' : (error && error.code===3 ? 'timeout' : 'unavailable');
      sessionWorkerRequest('/session/location',{body:{sessionId:targetSessionId,status}}).catch(()=>null);
    },{enableHighAccuracy:true,timeout:20000,maximumAge:60000});
  }

  async function startLoginTracking(){
    if(!currentAccount || !auth || !auth.currentUser) return;
    if(loginHeartbeatTimer) clearInterval(loginHeartbeatTimer);
    loginSessionId=createClientId('session');
    try{
      await sessionWorkerRequest('/session/start',{body:Object.assign({sessionId:loginSessionId},detectLoginDevice())});
      loginHeartbeatTimer=setInterval(()=>sendLoginHeartbeat(document.hidden ? 'away' : 'online'),LOGIN_HEARTBEAT_MS);
      // Vaqtincha GPS ruxsat so‘ralmaydi; login auditi va heartbeat saqlanadi.
      // requestPreciseLoginLocation(loginSessionId);
    }catch(error){
      console.warn('HETK login tracking:',error && error.message ? error.message : error);
    }
  }

  function endLoginTracking(keepalive){
    if(loginHeartbeatTimer){clearInterval(loginHeartbeatTimer);loginHeartbeatTimer=null;}
    const sessionId=loginSessionId;
    const token=loginSessionToken;
    loginSessionId='';loginSessionToken='';
    if(!sessionId || !token) return Promise.resolve();
    const request=fetch(`${SESSION_WORKER_URL}/session/end`,{
      method:'POST',keepalive:!!keepalive,
      headers:{'Authorization':'Bearer '+token,'Content-Type':'application/json'},
      body:JSON.stringify({sessionId})
    }).catch(()=>null);
    return keepalive ? Promise.resolve() : request;
  }

  function loginAuditState(row){
    const now=Date.now();
    if(row.endedAt) return {key:'offline',label:'Chiqdi'};
    if(now-Number(row.lastSeenAt || 0)>130000) return {key:'offline',label:'Aloqa uzilgan'};
    if(row.state==='away') return {key:'away',label:'Tanaffusda'};
    return {key:'online',label:'Hozir saytda'};
  }

  function formatLoginDate(value){
    if(!value) return '—';
    try{return new Date(Number(value)).toLocaleString('uz-UZ',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});}catch(_e){return '—';}
  }

  function formatLoginDuration(seconds){
    seconds=Math.max(0,Math.round(Number(seconds || 0)));
    if(seconds<60) return seconds ? `${seconds} soniya` : '1 daq.dan kam';
    const minutes=Math.floor(seconds/60);
    if(minutes<60) return `${minutes} daqiqa`;
    const hours=Math.floor(minutes/60);const rest=minutes%60;
    return rest ? `${hours} soat ${rest} daq.` : `${hours} soat`;
  }

  function ensureLoginAuditUI(){
    const host=byId('hetk-login-security-pane');
    if(!host || host.dataset.ready==='1') return;
    host.dataset.ready='1';
    host.innerHTML=`
      <div class="hetk-login-audit">
        <div class="hetk-login-audit-head">
          <div><h3><i class="fas fa-shield-alt"></i> Kirish va qurilmalar nazorati</h3><p>Kim, qachon, qaysi qurilma va GPS joylashuvdan kirganini kuzatish.</p></div>
          <button id="hetk-login-audit-refresh" class="hetk-login-audit-refresh" type="button"><i class="fas fa-sync-alt"></i> Yangilash</button>
        </div>
        <div class="hetk-login-audit-summary">
          <div class="hetk-login-audit-stat green"><i class="fas fa-signal"></i><div><span>Hozir saytda</span><b id="hetk-audit-online">0</b></div></div>
          <div class="hetk-login-audit-stat"><i class="fas fa-sign-in-alt"></i><div><span>Bugungi kirishlar</span><b id="hetk-audit-today">0</b></div></div>
          <div class="hetk-login-audit-stat violet"><i class="fas fa-users"></i><div><span>Foydalanuvchilar</span><b id="hetk-audit-users">0</b></div></div>
          <div class="hetk-login-audit-stat amber"><i class="fas fa-mobile-alt"></i><div><span>Qurilmalar</span><b id="hetk-audit-devices">0</b></div></div>
        </div>
        <div class="hetk-login-audit-filters">
          <label class="hetk-login-audit-search"><i class="fas fa-search"></i><input id="hetk-login-audit-search" placeholder="Hodim, login, hudud yoki qurilma..."></label>
          <select id="hetk-login-audit-days"><option value="1">Oxirgi 24 soat</option><option value="7">Oxirgi 7 kun</option><option value="30" selected>Oxirgi 30 kun</option><option value="90">Oxirgi 90 kun</option><option value="36500">Barcha tarix</option></select>
          <select id="hetk-login-audit-status"><option value="all">Barcha holatlar</option><option value="online">Hozir saytda</option><option value="away">Tanaffusda</option><option value="offline">Chiqib ketgan</option></select>
        </div>
        <div id="hetk-login-audit-list" class="hetk-login-audit-list"><div class="hetk-login-audit-empty">Kirishlar yuklanmoqda...</div></div>
        <div class="hetk-login-audit-privacy"><i class="fas fa-info-circle"></i> Ruxsat berilganda GPS koordinata shifrlanib saqlanadi va faqat Bosh adminda ochiladi. GPS ishlamasa IP bo‘yicha taxminiy hudud ko‘rsatiladi; to‘liq IP saqlanmaydi.</div>
      </div>`;
    byId('hetk-login-audit-refresh').addEventListener('click',()=>loadLoginHistory(true));
    byId('hetk-login-audit-days').addEventListener('change',()=>loadLoginHistory(true));
    byId('hetk-login-audit-search').addEventListener('input',renderLoginHistory);
    byId('hetk-login-audit-status').addEventListener('change',renderLoginHistory);
  }

  // V44: kirish nazoratidagi ish hududi GPS/IP joylashuvidan alohida.
  // Xodim UID si bo'yicha users + Folders ma'lumoti bir marta olinadi;
  // har bir sessiya uchun Firebase so'rovi yuborilmaydi.
  function loginAuditDistrictName(text){
    return /(?:^|[\s/])(?:sh\.?\s*et|t\.?\s*et|res|tuman(?:i)?|shahar(?:i)?)(?=$|[\s/.,-])/i.test(String(text||''));
  }
  function loginAuditOrganization(row){
    const user=loginAuditUsers[row.uid]||{};
    const folders=loginAuditFolders;
    const districts=[];
    Object.entries(user.folders||{}).filter(([,v])=>!!v).forEach(([root])=>{
      let cursor=root,guard=0,seen=new Set();
      while(folders[cursor]&&guard++<90&&!seen.has(cursor)){
        seen.add(cursor);
        const folder=folders[cursor]||{};
        const name=String(folder.name||folder.title||'').trim();
        if(loginAuditDistrictName(name)){districts.push(name);break;}
        cursor=String(folder.parentId||folder.parent||folder.parentKey||'root');
      }
    });
    const names=[...new Set(districts)];
    let district=names.length===1?names[0]:(names.length>1?'Bir nechta tuman/shahar':'');
    if(!district&&loginAuditDistrictName(user.region))district=user.region;
    if(!district&&loginAuditDistrictName(row.workRegion))district=row.workRegion;
    const zone=String(user.workZoneName||'').trim();
    return district||(zone?`U/J: ${zone}`:'Hudud aniqlanmadi');
  }
  async function loadLoginAuditOrganization(){
    if(loginAuditOrgLoadedAt&&Date.now()-loginAuditOrgLoadedAt<300000)return;
    if(!window.HETKData||typeof window.HETKData.readUsers!=='function')return;
    try{
      const [usersSnap,foldersSnap]=await Promise.all([window.HETKData.readUsers(false),firebase.database().ref('Folders').once('value')]);
      loginAuditUsers=usersSnap&&usersSnap.val&&usersSnap.val()||{};
      loginAuditFolders=foldersSnap.val()||{};
      loginAuditOrgLoadedAt=Date.now();
    }catch(err){console.warn('Kirish nazorati ish hududi olinmadi:',err&&err.message||err);}
  }
  function renderLoginHistory(){
    const list=byId('hetk-login-audit-list');if(!list) return;
    const query=String((byId('hetk-login-audit-search')||{}).value || '').trim().toLowerCase();
    const wanted=String((byId('hetk-login-audit-status')||{}).value || 'all');
    const rows=loginHistoryRows.filter(row=>{
      const state=loginAuditState(row).key;
      if(wanted!=='all' && wanted!==state) return false;
      const haystack=[row.fullName,row.login,row.roleLabel,loginAuditOrganization(row),row.deviceType,row.browser,row.os,row.workRegion,row.city,row.region,row.country,row.maskedIp].join(' ').toLowerCase();
      return !query || haystack.includes(query);
    });
    const todayStart=new Date();todayStart.setHours(0,0,0,0);
    const online=new Set(loginHistoryRows.filter(row=>loginAuditState(row).key==='online').map(row=>row.uid).filter(Boolean)).size;
    const today=loginHistoryRows.filter(row=>Number(row.startedAt || 0)>=todayStart.getTime()).length;
    const users=new Set(loginHistoryRows.map(row=>row.uid).filter(Boolean)).size;
    const devices=new Set(loginHistoryRows.map(row=>`${row.uid || ''}:${row.deviceId || ''}`).filter(value=>!value.endsWith(':'))).size;
    if(byId('hetk-audit-online')) byId('hetk-audit-online').textContent=online;
    if(byId('hetk-audit-today')) byId('hetk-audit-today').textContent=today;
    if(byId('hetk-audit-users')) byId('hetk-audit-users').textContent=users;
    if(byId('hetk-audit-devices')) byId('hetk-audit-devices').textContent=devices;
    if(!rows.length){list.innerHTML='<div class="hetk-login-audit-empty"><i class="fas fa-search"></i><br>Tanlangan filtr bo‘yicha kirish topilmadi.</div>';return;}
    list.innerHTML=`<div class="hetk-login-audit-row header"><div>Hodim</div><div>Kirgan vaqt</div><div>Qurilma</div><div>Kirish joyi</div><div>Saytda bo‘lgan</div><div>Holati</div></div>`+rows.map(row=>{
      const state=loginAuditState(row);
      const location=[row.city,row.region,row.country].filter(Boolean).filter((value,index,array)=>array.indexOf(value)===index).join(', ') || 'Aniqlanmadi';
      const gps=row.gps && Number.isFinite(Number(row.gps.latitude)) && Number.isFinite(Number(row.gps.longitude)) ? row.gps : null;
      const gpsAccuracy=gps ? Math.max(0,Math.round(Number(gps.accuracy || 0))) : 0;
      const gpsMapUrl=gps ? `https://www.google.com/maps?q=${encodeURIComponent(Number(gps.latitude).toFixed(6)+','+Number(gps.longitude).toFixed(6))}` : '';
      const gpsFallbackLabel=row.gpsStatus==='denied' ? 'GPS ruxsati berilmadi' : (row.gpsStatus==='timeout' ? 'GPS javobi kechikdi' : (row.gpsStatus==='unavailable' ? 'GPS aniqlanmadi' : 'GPS ruxsati kutilmoqda'));
      const placeTitle=gps ? 'GPS orqali aniqlandi' : location;
      const placeDetail=gps
        ? `${row.workRegion ? escapeHtml(row.workRegion)+' · ' : ''}<a class="hetk-login-map-link" href="${gpsMapUrl}" target="_blank" rel="noopener noreferrer"><i class="fas fa-map-marker-alt"></i> Xaritada ko‘rish</a>${gpsAccuracy ? ` · ±${gpsAccuracy} metr` : ''}`
        : `${escapeHtml(gpsFallbackLabel)} · IP: ${escapeHtml(row.maskedIp || 'yashirilgan')}`;
      const device=[row.deviceType,row.os].filter(Boolean).join(' · ') || 'Noma’lum qurilma';
      const detail=[row.browser,row.screenSize].filter(Boolean).join(' · ');
      let duration=Number(row.activeSeconds || 0);
      if(state.key==='online') duration+=Math.min(90,Math.max(0,(Date.now()-Number(row.lastSeenAt || Date.now()))/1000));
      return `<div class="hetk-login-audit-row">
        <div class="hetk-login-audit-person"><span class="hetk-login-audit-avatar"><i class="fas fa-user"></i></span><span><b>${escapeHtml(row.fullName || row.login || 'Foydalanuvchi')}</b><small>${escapeHtml(row.roleLabel || row.login || '—')}</small><small class="hetk-login-audit-work-region"><i class="fas fa-map-marker-alt"></i> ${escapeHtml(loginAuditOrganization(row))}</small></span></div>
        <div class="hetk-login-audit-cell" data-label="Kirgan vaqt"><b>${escapeHtml(formatLoginDate(row.startedAt))}</b><small>Oxirgi faollik: ${escapeHtml(formatLoginDate(row.lastSeenAt))}</small></div>
        <div class="hetk-login-audit-cell" data-label="Qurilma"><b>${escapeHtml(device)}</b><small>${escapeHtml(detail || '—')}</small></div>
        <div class="hetk-login-audit-cell" data-label="Kirish joyi"><b>${escapeHtml(placeTitle)}</b><small>${placeDetail}</small></div>
        <div class="hetk-login-audit-cell" data-label="Davomiylik"><b>${escapeHtml(formatLoginDuration(duration))}</b><small>${row.endedAt ? `Chiqdi: ${escapeHtml(formatLoginDate(row.endedAt))}` : 'Faol vaqt'}</small></div>
        <div data-label="Holati"><span class="hetk-login-audit-status ${state.key}"><i class="fas fa-circle"></i>${state.label}</span></div>
      </div>`;
    }).join('');
  }

  async function loadLoginHistory(force){
    if(!currentAccount || currentAccount.role!=='super_admin' || loginHistoryLoading) return;
    if(!force && loginHistoryLoadedAt && Date.now()-loginHistoryLoadedAt<30000){renderLoginHistory();return;}
    ensureLoginAuditUI();
    const btn=byId('hetk-login-audit-refresh');const list=byId('hetk-login-audit-list');
    loginHistoryLoading=true;if(btn) btn.disabled=true;
    if(list && !loginHistoryLoadedAt) list.innerHTML='<div class="hetk-login-audit-empty">Kirishlar yuklanmoqda...</div>';
    try{
      const days=String((byId('hetk-login-audit-days')||{}).value || '30');
      const result=await sessionWorkerRequest(`/session/list?days=${encodeURIComponent(days)}`,{method:'GET'});
      loginHistoryRows=Array.isArray(result.sessions) ? result.sessions : [];
      await loadLoginAuditOrganization();
      loginHistoryLoadedAt=Date.now();renderLoginHistory();
    }catch(error){
      if(list) list.innerHTML=`<div class="hetk-login-audit-error"><b>Kirish tarixini yuklab bo‘lmadi.</b><br>${escapeHtml(error && error.message ? error.message : 'Worker kodini tekshiring.')}</div>`;
    }finally{loginHistoryLoading=false;if(btn) btn.disabled=false;}
  }

  function configureLoginAudit(account){
    const tab=document.querySelector('[data-profile-tab="security"]');
    const pane=document.querySelector('[data-profile-pane="security"]');
    const tabs=tab && tab.closest('.hetk-profile-tabs');
    const allowed=!!(account && account.role==='super_admin');
    if(tab) tab.hidden=!allowed;
    if(tabs) tabs.classList.toggle('has-security',allowed);
    if(!allowed){
      if(tab && tab.classList.contains('active')){
        tab.classList.remove('active');
        tab.setAttribute('aria-selected','false');
      }
      if(pane){pane.hidden=true;pane.style.display='none';}
      if(loginHistoryTimer){clearInterval(loginHistoryTimer);loginHistoryTimer=null;}
      return;
    }
  }

  function bindLoginAuditEvents(){
    if(document.documentElement.dataset.loginAuditBound==='1') return;
    document.documentElement.dataset.loginAuditBound='1';
    document.addEventListener('hetk-profile-tab-changed',event=>{
      if(!event.detail || event.detail.tab!=='security' || !currentAccount || currentAccount.role!=='super_admin') return;
      loadLoginHistory(false);
      if(!loginHistoryTimer) loginHistoryTimer=setInterval(()=>loadLoginHistory(true),LOGIN_HEARTBEAT_MS);
    });
    document.addEventListener('visibilitychange',()=>{
      if(!loginSessionId) return;
      sendLoginHeartbeat(document.hidden ? 'away' : 'online');
    });
    window.addEventListener('pagehide',()=>endLoginTracking(true));
  }

  function populateProfile(account){
    const nameEl = byId('profile-name');
    const posEl = byId('profile-position');
    const regionEl = byId('profile-region');
    if(nameEl) nameEl.textContent = account.fullName || 'F.I.Sh';
    if(posEl) posEl.textContent = getRoleLabel(account);
    if(regionEl){
      const zoneRole = account.role === 'master' || account.role === 'electrician';
      regionEl.textContent = zoneRole ? '' : (account.region || 'Hudud biriktirilmagan');
      regionEl.style.display = zoneRole ? 'none' : '';
    }
    const avatar = document.querySelector('.hetk-profile-avatar');
    applyAvatar(avatar, accountAvatarUrl(account));
    renderProfileSafetySummary(account);
    configureProfileRoleAccess(account);
    window.HETKTransfers?.bind(account);
    configureLoginAudit(account);
    const activeTab=document.querySelector('.hetk-profile-tab.active[data-profile-tab]');
    if(activeTab) loadProfilePane(activeTab.dataset.profileTab);
    installLogoutButton();
  }

  function configureProfileRoleAccess(account){
    document.body.classList.toggle('hetk-unassigned',account?.role==='unassigned');
    const minimal=!!(account && SUPPORT_ROLES.has(account.role) && account.role!=='document_technician');
    ['employees','files','personal','security'].forEach(name=>{
      const tab=document.querySelector(`.hetk-profile-tab[data-profile-tab="${name}"]`);
      const pane=document.querySelector(`.hetk-profile-pane[data-profile-pane="${name}"]`);
      if(tab) tab.hidden=minimal || (name==='security' && account.role!=='super_admin');
      if(minimal && pane){pane.hidden=true;pane.style.display='none';pane.classList.remove('active');}
    });
    document.body.classList.toggle('hetk-minimal-support-role',minimal);
  }

  function isProfilePaneActive(tabName){
    const pane=document.querySelector(`[data-profile-pane="${tabName}"]`);
    return !!(pane && !pane.hidden && pane.classList.contains('active'));
  }

  async function loadProfilePane(tabName){
    if(!currentAccount || !tabName) return;
    if(SUPPORT_ROLES.has(currentAccount.role) && currentAccount.role!=='document_technician' && tabName!=='messages') return;
    if(tabName==='employees'){
      // Hodimlar bo‘limi har ochilganda barcha papkalar yig‘ilgan holatdan boshlanadi.
      teamTreeExpanded=new Set(['__root__']);
      teamTreeAutoInitialized=true;
      selectedTeamUid=null;
      renderEmployeesManager(currentAccount);
      return;
    }
    if(tabName==='messages'){
      renderCommunicationPane();
      await startUserMessages(currentAccount.uid);
      if(isProfilePaneActive('messages')) renderCommunicationPane();
      return;
    }
    if(tabName==='files'){
      renderSavedFilesPane();
      await startUserMessages(currentAccount.uid);
      if(isProfilePaneActive('files')) renderSavedFilesPane();
      return;
    }
    if(tabName==='personal'){
      renderPersonalEditor(currentAccount);
      return;
    }
    if(tabName==='security' && currentAccount.role==='super_admin'){
      ensureLoginAuditUI();
    }
  }

  function renderPersonalEditor(account){
    const pane = document.querySelector('[data-profile-pane="personal"]');
    if(!pane) return;
    const roleLabel = getRoleLabel(account);
    pane.innerHTML = `
      <div class="hetk-account-card">
        <div class="hetk-account-head">
          <div class="hetk-account-photo" id="hetk-account-photo">
            <div class="hetk-account-photo-placeholder" id="hetk-account-photo-preview"><i class="fas fa-user"></i></div>
            <label class="hetk-account-photo-btn" for="hetk-account-photo-input" title="Rasmni almashtirish"><i class="fas fa-camera"></i></label>
            <input id="hetk-account-photo-input" type="file" accept="image/*" hidden>
          </div>
          <div><h3>${escapeHtml(account.fullName || 'F.I.Sh')}</h3><p>${escapeHtml(roleLabel)}${(account.role==='master'||account.role==='electrician'||(optionalZoneRoles.has(account.role)&&account.workZoneId)) ? '' : ' · '+escapeHtml(account.region || 'Hudud biriktirilmagan')}</p></div>
        </div>
        <div class="hetk-account-body">
          <div class="hetk-account-grid">
            <div class="hetk-account-field"><label>F.I.Sh</label><input id="hetk-edit-name" value="${escapeAttr(account.fullName || '')}"></div>
            <div class="hetk-account-field"><label>Telefon</label><input id="hetk-edit-phone" value="${escapeAttr(account.phone || '')}" placeholder="+998 ..."></div>
            <div class="hetk-account-field"><label>Jinsi</label><select id="hetk-edit-gender"><option value="male" ${normalizeGender(account.gender)==='male'?'selected':''}>Erkak</option><option value="female" ${normalizeGender(account.gender)==='female'?'selected':''}>Ayol</option></select></div>
            <div class="hetk-account-field" id="hetk-login-field"><label>Login</label><input id="hetk-edit-login" value="${escapeAttr(account.login || '')}" autocomplete="username" placeholder="Masalan: tojiev1"><small class="hetk-field-error" id="hetk-login-error"></small></div>
            <div class="hetk-account-field" id="hetk-login-password-field"><label>Loginni o‘zgartirish uchun hozirgi parol</label><input id="hetk-login-current-password" type="password" autocomplete="current-password" placeholder="Login o‘zgarmasa shart emas"><small class="hetk-field-error" id="hetk-login-password-error"></small></div>
            <div class="hetk-account-field"><label>Lavozim</label><div style="overflow-wrap:anywhere">${escapeHtml(roleLabel)}</div></div>
            ${(account.role==='master'||account.role==='electrician'||(optionalZoneRoles.has(account.role)&&account.workZoneId)) ? `<div class="hetk-account-field"><label>Ustalik joyi</label><input value="${escapeAttr(account.workZoneName || account.region || '')}" readonly></div>` : `<div class="hetk-account-field"><label>Hudud / RES</label><input value="${escapeAttr(account.region || '')}" readonly></div>`}
            <div class="hetk-account-field"><label>Holati</label><input value="${account.active === false ? 'Nofaol' : 'Faol'}" readonly></div>
          </div>
          <div class="hetk-account-actions"><button id="hetk-save-profile" class="hetk-account-btn primary" type="button"><i class="fas fa-save"></i> Saqlash</button></div>
          <div class="hetk-account-status" id="hetk-profile-save-status"></div>
          <div id="hetk-profile-audit-history" class="hetk-team-detail-section"><h4><i class="fas fa-history"></i> Ma’lumotlar tahriri tarixi</h4><p>Yuklanmoqda...</p></div>

          <div class="hetk-account-password">
            <h4><i class="fas fa-key"></i> Parolni almashtirish</h4>
            <div class="hetk-account-grid">
              <div class="hetk-account-field"><label>Hozirgi parol</label><input id="hetk-current-password" type="password" autocomplete="current-password"></div>
              <div class="hetk-account-field"><label>Yangi parol</label><input id="hetk-new-password" type="password" autocomplete="new-password" placeholder="Kamida 6 ta belgi"></div>
              <div class="hetk-account-field"><label>Yangi parolni takrorlang</label><input id="hetk-new-password2" type="password" autocomplete="new-password" placeholder="Yangi parolni yana kiriting"></div>
            </div>
            <div class="hetk-account-actions"><button id="hetk-change-password" class="hetk-account-btn light" type="button"><i class="fas fa-lock"></i> Parolni yangilash</button></div>
            <div class="hetk-account-status" id="hetk-password-status"></div>
          </div>
        </div>
        ${renderProfileSafetySections(account)}
      </div>`;

    const photoPreview = byId('hetk-account-photo-preview');
    applyAvatar(photoPreview, accountAvatarUrl(account));
    byId('hetk-account-photo-input').addEventListener('change', handlePhotoUpload);
    byId('hetk-save-profile').addEventListener('click', saveProfileChanges);
    byId('hetk-change-password').addEventListener('click', changePassword);
    bindSafetyActions(pane);
    const loginEl=byId('hetk-edit-login'); if(loginEl) loginEl.addEventListener('input',clearLoginFieldErrors);
    const loginPwd=byId('hetk-login-current-password'); if(loginPwd) loginPwd.addEventListener('input',clearLoginFieldErrors);
    loadOwnProfileAudit(account.uid);
  }

  async function loadOwnProfileAudit(uid){
    const box=byId('hetk-profile-audit-history');if(!box||!uid)return;
    try{
      const snap=await databaseRef.ref(`EmployeeProfileAudit/${uid}`).orderByChild('createdAt').limitToLast(15).once('value');
      const rows=Object.values(snap.val()||{}).filter(Boolean).sort((a,b)=>Number(b.createdAt||0)-Number(a.createdAt||0));
      box.innerHTML=`<h4><i class="fas fa-history"></i> Ma’lumotlar tahriri tarixi</h4>${rows.length?rows.map(row=>`<div class="hetk-delegation-current"><i class="fas fa-user-edit"></i><div><b>${escapeHtml(row.actorName||'Texnik hodim')}</b><span>${escapeHtml(noticeTime(row.createdAt))}</span><p>${escapeHtml(noticeChanges(row.changes).join(', ')||'Ma’lumotlar yangilandi')}</p></div></div>`).join(''):'<p>Hozircha texnik hodim tomonidan tahrir qilinmagan.</p>'}`;
    }catch(_e){box.innerHTML='<h4><i class="fas fa-history"></i> Ma’lumotlar tahriri tarixi</h4><p>Tarixni yuklab bo‘lmadi.</p>';}
  }

  function roleDef(role){
    return ROLE_DEFS[role] || {label: role || 'Hodim', level: 0, createRoles: [], canCreateUsers:false, canDeactivateUsers:false, canManagePermissions:false, canManageFolders:false};
  }

  function isDispatcherRole(account){
    return !!account && DISPATCHER_GROUP_ROLES.has(account.role);
  }

  function defaultPermissionsForRole(role){
    const def = roleDef(role);
    const tbReadOnly=['tb_engineer','regional_tb_chief','regional_tb_operations_engineer','regional_tb_engineer','regional_fire_safety_engineer','republic_tb_engineer'].includes(role);
    const dispatcherRole=DISPATCHER_GROUP_ROLES.has(role);
    const supportRole=SUPPORT_ROLES.has(role);
    const askueEditor=ASKUE_ELEMENT_EDITOR_ROLES.has(role);
    const tpEditor=['regional_capital_construction_deputy','regional_deputy_chief_engineer'].includes(role);
    const managementViewer=MANAGEMENT_ROLES.has(role) && !['regional_director','regional_chief_engineer'].includes(role);
    const noElements=NO_ELEMENT_ACCESS_ROLES.has(role);
    return {
      createUsers: !!def.canCreateUsers,
      deactivateUsers: !!def.canDeactivateUsers,
      managePermissions: !!def.canManagePermissions,
      manageFolders: !!def.canManageFolders,
      createElements: !noElements && !askueEditor && !managementViewer && !tbReadOnly && !dispatcherRole && !supportRole && !READ_ONLY_COMMENT_ROLES.has(role) && !READ_ONLY_VIEW_ROLES.has(role),
      editElements: !noElements && (askueEditor || tpEditor || role==='contract_service_engineer' || (!managementViewer && !tbReadOnly && !supportRole && !READ_ONLY_COMMENT_ROLES.has(role) && !READ_ONLY_VIEW_ROLES.has(role))),
      deleteElements: !noElements && !askueEditor && !managementViewer && !tbReadOnly && !dispatcherRole && !supportRole && !READ_ONLY_COMMENT_ROLES.has(role) && !READ_ONLY_VIEW_ROLES.has(role),
      commentElements: !noElements && role!=='document_technician' && !MINIMAL_SUPPORT_ROLES.has(role) && !READ_ONLY_VIEW_ROLES.has(role)
    };
  }

  function hasPermission(permission, account){
    const acc = account || currentAccount;
    if(!acc) return false;
    if(acc.role === 'super_admin') return true;
    // Eski saqlangan permissions:true bo'lsa ham TP/KTP huquqi berilmaydi.
    if(NO_ELEMENT_ACCESS_ROLES.has(acc.role) && ['manageFolders','createElements','editElements','deleteElements','commentElements'].includes(permission)) return false;
    const tbReadOnly=['tb_engineer','regional_tb_chief','regional_tb_operations_engineer','regional_tb_engineer','regional_fire_safety_engineer','republic_tb_engineer'].includes(acc.role);
    if(MINIMAL_SUPPORT_ROLES.has(acc.role)) return false;
    if(acc.role==='document_technician') return false;
    if(READ_ONLY_VIEW_ROLES.has(acc.role)) return false;
    if(acc.role==='contract_service_engineer') return ['editElements','commentElements'].includes(permission);
    if(ASKUE_ELEMENT_EDITOR_ROLES.has(acc.role) && ['createElements','deleteElements','manageFolders'].includes(permission)) return false;
    if(ASKUE_ELEMENT_EDITOR_ROLES.has(acc.role) && ['editElements','commentElements'].includes(permission)) return true;
    if(['regional_capital_construction_deputy','regional_deputy_chief_engineer'].includes(acc.role)) return ['editElements','commentElements'].includes(permission);
    if(MANAGEMENT_ROLES.has(acc.role) && !['regional_director','regional_chief_engineer'].includes(acc.role) && ['createElements','editElements','deleteElements','manageFolders','createUsers','deactivateUsers','managePermissions'].includes(permission)) return false;
    if(READ_ONLY_COMMENT_ROLES.has(acc.role) && ['createElements','editElements','deleteElements','manageFolders'].includes(permission)) return false;
    if(READ_ONLY_COMMENT_ROLES.has(acc.role) && permission==='commentElements') return true;
    if(tbReadOnly && ['createElements','editElements','deleteElements'].includes(permission)) return false;
    // Dispetcher ish stolida barcha mavjud elementlarni ko'radi va tahrirlaydi,
    // lekin tarmoq tuzilmasi yoki elementlar sonini o'zgartira olmaydi.
    // Bu qat'iy tekshiruv eski akkauntlarda saqlanib qolgan ruxsatlarni ham bekor qiladi.
    if(isDispatcherRole(acc) && ['manageFolders','createElements','deleteElements'].includes(permission)) return false;
    if(isDispatcherRole(acc) && ['editElements','commentElements'].includes(permission)) return true;
    if(permission==='commentElements') return true;
    if(acc.permissions && Object.prototype.hasOwnProperty.call(acc.permissions, permission)) return !!acc.permissions[permission];
    const def = roleDef(acc.role);
    const map = {
      createUsers:'canCreateUsers',
      deactivateUsers:'canDeactivateUsers',
      managePermissions:'canManagePermissions',
      manageFolders:'canManageFolders'
    };
    if(['createElements','editElements','deleteElements'].includes(permission)) return !tbReadOnly && !READ_ONLY_COMMENT_ROLES.has(acc.role) && !READ_ONLY_VIEW_ROLES.has(acc.role);
    return !!def[map[permission]];
  }

  function getChildrenFolderIds(folderId, folderMap){
    const out=[];
    Object.keys(folderMap || {}).forEach(id => {
      if(folderMap[id] && folderMap[id].parentId === folderId){
        out.push(id);
        out.push(...getChildrenFolderIds(id, folderMap));
      }
    });
    return out;
  }

  function getAccessibleFolderIds(account, folderMap){
    const acc = account || currentAccount;
    const folders = folderMap || teamFoldersCache || {};
    if(!acc) return [];
    // Bosh dispetcher va dispetcherga tezkor nazorat uchun butun daraxt ochiq.
    // Bu faqat ko'rish/tahrirlash doirasini kengaytiradi; yaratish va o'chirish
    // huquqlari hasPermission() ichida alohida bloklangan.
    const roots = Object.keys(acc.folders || {}).filter(id => acc.folders[id]);
    const rootsKey=roots.slice().sort().join('|')+'::'+String(acc.role||'')+'::'+String(!!acc.rootAccess);
    const cached=accessibleFolderCache.get(acc);
    if(cached&&cached.folders===folders&&cached.rootsKey===rootsKey)return cached.ids.slice();
    if(MINIMAL_SUPPORT_ROLES.has(acc.role)){accessibleFolderCache.set(acc,{folders,rootsKey,ids:[],set:new Set()});return [];}
    if(acc.rootAccess || ['super_admin','republic_tb_engineer'].includes(acc.role)){const ids=Object.keys(folders);accessibleFolderCache.set(acc,{folders,rootsKey,ids,set:new Set(ids)});return ids.slice();}
    const set = new Set();
    roots.forEach(id => {
      if(!folders[id]) return;
      set.add(id);
      getChildrenFolderIds(id, folders).forEach(child => set.add(child));
    });
    const ids=Array.from(set);accessibleFolderCache.set(acc,{folders,rootsKey,ids,set});return ids.slice();
  }

  function getAccessibleFolderSet(account, folderMap){
    const acc=account||currentAccount;
    const folders=folderMap||teamFoldersCache||{};
    if(!acc)return new Set();
    getAccessibleFolderIds(acc,folders);
    const cached=accessibleFolderCache.get(acc);
    return cached&&cached.folders===folders&&cached.set ? cached.set : new Set();
  }

  function getVisibleFolderIds(account, folderMap){
    const acc = account || currentAccount;
    const folders = folderMap || teamFoldersCache || {};
    if(!acc) return [];
    if(acc.rootAccess) return Object.keys(folders);
    const set = new Set(getAccessibleFolderIds(acc, folders));
    Array.from(set).forEach(id => {
      let cur=id;
      let guard=0;
      while(cur && cur !== 'root' && folders[cur] && guard < 100){
        const parent=folders[cur].parentId;
        if(parent && parent !== 'root') set.add(parent);
        cur=parent;
        guard++;
      }
    });
    return Array.from(set);
  }

  function canAccessFolder(folderId, folderMap, account){
    const acc=account || currentAccount;
    if(!acc) return false;
    if(folderId === 'root') return true;
    if(acc.rootAccess) return true;
    return getAccessibleFolderIds(acc, folderMap || teamFoldersCache).includes(folderId);
  }

  function canSeeFolder(folderId, folderMap, account){
    const acc=account || currentAccount;
    if(!acc) return false;
    if(folderId === 'root') return true;
    if(acc.rootAccess) return true;
    return getVisibleFolderIds(acc, folderMap || teamFoldersCache).includes(folderId);
  }

  function folderPath(folderId, folderMap){
    const folders=folderMap || teamFoldersCache || {};
    const path=[];
    let cur=folderId, guard=0;
    while(cur && cur !== 'root' && folders[cur] && guard < 100){
      path.unshift(folders[cur].name || 'Papka');
      cur=folders[cur].parentId;
      guard++;
    }
    return path.join(' / ');
  }

  function normalizeSelectedFolderRoots(ids, folderMap){
    const folders=folderMap || teamFoldersCache || {};
    const unique=Array.from(new Set((ids || []).filter(id => folders[id])));
    return unique.filter(id => {
      let cur=folders[id] && folders[id].parentId;
      let guard=0;
      while(cur && cur !== 'root' && folders[cur] && guard < 100){
        if(unique.includes(cur)) return false;
        cur=folders[cur].parentId;
        guard++;
      }
      return true;
    });
  }

  function accountFolderRoots(account){
    return Object.keys((account && account.folders) || {}).filter(id => account.folders[id]);
  }

  function isTargetWithinScope(target){
    if(!currentAccount || !target) return false;
    if(['super_admin','republic_tb_engineer'].includes(currentAccount.role) || currentAccount.rootAccess) return true;
    if(target.rootAccess) return false;
    const mySet=getAccessibleFolderSet(currentAccount,teamFoldersCache);
    const targetRoots=accountFolderRoots(target);
    if(!targetRoots.length) return false;
    return targetRoots.every(id => mySet.has(id));
  }

  // Xodimlar ro'yxati va yakka xabarlar uchun bir xil bo'lim chegarasi.
  function isPeerInDepartment(viewer,target){
    if(!viewer||!target) return false;
    if(viewer.uid===target.uid) return true;
    if(viewer.role==='electrician') return !!viewer.workZoneId && viewer.workZoneId===target.workZoneId;
    if(DISPATCHER_GROUP_ROLES.has(viewer.role)){
      if(viewer.role==='dispatcher'||viewer.role==='chief_dispatcher') return true;
      return DISPATCHER_GROUP_ROLES.has(target.role) && messageSameTerritory(viewer,target);
    }
    if(ASKUE_DEPARTMENT_ROLES.has(viewer.role)) return ASKUE_DEPARTMENT_ROLES.has(target.role) && messageSameTerritory(viewer,target);
    return null;
  }
  function canDirectMessageTarget(viewer,target){
    const department=isPeerInDepartment(viewer,target);
    return department===null ? messageSameTerritory(viewer,target) : department;
  }

  function canViewTarget(target){
    if(!currentAccount || !target) return false;
    if(target.uid === currentAccount.uid) return true;
    if(currentAccount.role === 'super_admin') return true;
    const department=isPeerInDepartment(currentAccount,target);
    if(department!==null) return department;
    if(currentAccount.role === 'document_technician') return isTargetWithinScope(target);
    // MMQXT va E muhandisi o‘z hududidagi barcha hodimlarni, lavozimidan qat’i nazar ko‘radi.
    if(isSafetyOfficer(currentAccount)) return isTargetWithinScope(target);
    if(MANAGEMENT_ROLES.has(currentAccount.role)) return isTargetWithinScope(target);
    if(Number(target.level || roleDef(target.role).level || 0) >= Number(currentAccount.level || roleDef(currentAccount.role).level || 0)) return false;
    return isTargetWithinScope(target);
  }

  function canManageTarget(target, action){
    if(!currentAccount || !target || target.uid === currentAccount.uid) return false;
    const myDef=roleDef(currentAccount.role);
    const targetLevel=Number(target.level || roleDef(target.role).level || 0);
    const myLevel=Number(currentAccount.level || myDef.level || 0);
    if(targetLevel >= myLevel) return false;
    if(!isTargetWithinScope(target)) return false;
    if(currentAccount.role === 'super_admin') return true;
    if(currentAccount.role === 'document_technician') return action==='edit';
    if(action === 'permissions' && hasPermission('managePermissions')) return true;
    if(action === 'deactivate' && hasPermission('deactivateUsers')){
      return (myDef.createRoles || []).includes(target.role);
    }
    if(action === 'role' || action === 'edit'){
      return hasPermission('createUsers') && (myDef.createRoles || []).includes(target.role);
    }
    return false;
  }

  function getCreatableRoles(){
    if(!currentAccount) return [];
    return (roleDef(currentAccount.role).createRoles || []).filter(r => ROLE_DEFS[r] && !ROLE_DEFS[r].hidden);
  }

  const DELEGATION_REASONS={
    labor_leave:'Mehnat ta’tili',maternity_leave:'Homiladorlik va tug‘ish ta’tili',
    childcare_leave:'Bola parvarishlash ta’tili',medical_leave:'Davolanish / vaqtincha mehnatga layoqatsizlik',
    unpaid_leave:'Ish haqi saqlanmaydigan ta’til',business_trip:'Xizmat safari',other:'Boshqa sabab'
  };
  const REGIONAL_SAFETY_ROLES=new Set(['regional_tb_operations_engineer','regional_tb_engineer','regional_fire_safety_engineer','tb_engineer']);

  function dateKey(value){
    const d=value instanceof Date?value:new Date(value||Date.now());
    return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  }
  function delegationActive(row){
    if(!row||row.status!=='active') return false;
    const today=dateKey();
    return (!row.startDate||row.startDate<=today)&&(!row.endDate||row.endDate>=today);
  }
  function activeDelegationForAbsent(uid){
    const id=Object.keys(activeDelegationsCache).find(key=>activeDelegationsCache[key]&&activeDelegationsCache[key].status==='active'&&activeDelegationsCache[key].absentUid===uid);
    return id?Object.assign({id},activeDelegationsCache[id]):null;
  }
  function activeDelegationForDelegate(uid){
    const id=Object.keys(activeDelegationsCache).find(key=>activeDelegationsCache[key]&&activeDelegationsCache[key].status==='active'&&activeDelegationsCache[key].delegateUid===uid);
    return id?Object.assign({id},activeDelegationsCache[id]):null;
  }
  function actualManagerAccount(){
    return baseCurrentAccount&&currentAccount&&baseCurrentAccount.uid===currentAccount.uid?baseCurrentAccount:currentAccount;
  }
  function isShiftWorker(account){
    if(!account)return false;
    if(['dispatcher','chief_dispatcher','electrician','duty_electrician'].includes(account.role))return true;
    const text=(String(account.roleLabel||'')+' '+String(account.position||'')).toLocaleLowerCase('uz');
    return /dispetch|montyor|mantyor|elektromont|tchb|tchb|shofyor|haydovchi/.test(text);
  }
  function canAssignDelegation(target){
    const manager=actualManagerAccount();
    if(!manager||!target||manager.uid===target.uid||target.active===false||isShiftWorker(target)) return false;
    if(manager.role==='super_admin') return true;
    if(!isTargetWithinScope(target)) return false;
    if(TERRITORIAL_MANAGER_ROLES.has(manager.role)) return Number(target.level||roleDef(target.role).level)<Number(manager.level||roleDef(manager.role).level);
    return manager.role==='regional_tb_chief'&&REGIONAL_SAFETY_ROLES.has(target.role);
  }
  function delegationCandidates(target){
    return Object.keys(teamUsersCache).map(uid=>Object.assign({uid},teamUsersCache[uid]||{})).filter(user=>{
      if(user.uid===target.uid||user.active===false||isShiftWorker(user)||activeDelegationForAbsent(user.uid)||activeDelegationForDelegate(user.uid)) return false;
      if(user.role==='super_admin'||DIRECTOR_ROLES.has(user.role)) return false;
      if(!isTargetWithinScope(user)) return false;
      if(actualManagerAccount().role==='regional_tb_chief'&&!REGIONAL_SAFETY_ROLES.has(user.role)) return false;
      return true;
    }).sort((a,b)=>String(a.fullName||'').localeCompare(String(b.fullName||''),'uz'));
  }
  function delegationCardHtml(user){
    const row=activeDelegationForAbsent(user.uid);
    const incoming=activeDelegationForDelegate(user.uid);
    const canAssign=canAssignDelegation(user)&&!row;
    if(!row&&!incoming&&!canAssign) return '';
    const status=row?`<div class="hetk-delegation-current"><i class="fas fa-user-clock"></i><div><b>${escapeHtml(row.delegateName||'O‘rinbosar')}</b><span>${escapeHtml(row.reasonLabel||DELEGATION_REASONS[row.reason]||'Vaqtinchalik topshiriq')} · ${escapeHtml(row.startDate||'—')} — ${escapeHtml(row.endDate||'Noma’lum')}</span><p>${escapeHtml(row.justification||'')}</p></div></div>`:'';
    const incomingHtml=incoming?`<div class="hetk-delegation-current incoming"><i class="fas fa-people-arrows"></i><div><b>${escapeHtml(incoming.absentName||'Hodim')} vazifasini vaqtincha bajarmoqda</b><span>${escapeHtml(incoming.reasonLabel||DELEGATION_REASONS[incoming.reason]||'Vaqtinchalik topshiriq')} · ${escapeHtml(incoming.startDate||'—')} — ${escapeHtml(incoming.endDate||'Noma’lum')}</span></div></div>`:'';
    const canEnd=row&&(canAssignDelegation(user)||(baseCurrentAccount&&baseCurrentAccount.uid===user.uid));
    return `<div class="hetk-team-detail-section hetk-delegation-card"><h4>Vaqtinchalik vazifa topshirish</h4>${status}${incomingHtml}<div class="hetk-delegation-actions">${canAssign?`<button type="button" data-delegation-assign="${escapeAttr(user.uid)}"><i class="fas fa-person-circle-plus"></i> O‘rinbosar biriktirish</button>`:''}${canEnd?`<button type="button" class="end" data-delegation-end="${escapeAttr(row.id)}"><i class="fas fa-person-circle-check"></i> ${baseCurrentAccount&&baseCurrentAccount.uid===user.uid?'Ishga qaytdim':'Vakolatni yakunlash'}</button>`:''}</div></div>`;
  }
  function closeDelegationDialog(){const el=byId('hetk-delegation-editor');if(el)el.remove();}
  function delegationMessage(type,text){const el=byId('hetk-delegation-message');if(el){el.className='hetk-user-editor-message '+(text?`show ${type}`:'');el.textContent=text||'';}}
  function openDelegationDialog(uid){
    const target=teamUsersCache[uid]&&Object.assign({uid},teamUsersCache[uid]);
    if(!target||!canAssignDelegation(target)) return;
    const candidates=delegationCandidates(target);
    if(!candidates.length) return alert('Vakolatni qabul qiladigan mos faol hodim topilmadi.');
    closeDelegationDialog();
    const tomorrow=new Date();tomorrow.setDate(tomorrow.getDate()+1);
    const reasonKeys=Object.keys(DELEGATION_REASONS).filter(key=>target.gender!=='male'||!['maternity_leave','childcare_leave'].includes(key));
    document.body.insertAdjacentHTML('beforeend',`<div id="hetk-delegation-editor" class="hetk-user-editor"><div class="hetk-user-editor-backdrop" data-close-delegation></div><div class="hetk-user-editor-sheet"><div class="hetk-user-editor-head"><div><h3>Vaqtinchalik o‘rinbosar</h3><p>${escapeHtml(target.fullName||'Hodim')}ning vazifa va bildirishnomalarini vaqtincha topshirish.</p></div><button type="button" class="hetk-user-editor-close" data-close-delegation><i class="fas fa-times"></i></button></div><div class="hetk-user-editor-body"><div id="hetk-delegation-message" class="hetk-user-editor-message"></div><div class="hetk-user-form-grid"><div class="hetk-user-field"><label>O‘rinbosar *</label><select id="hetk-delegation-user">${candidates.map(u=>`<option value="${escapeAttr(u.uid)}">${escapeHtml(u.fullName||u.login)} — ${escapeHtml(getRoleLabel(u))}</option>`).join('')}</select></div><div class="hetk-user-field"><label>Asos *</label><select id="hetk-delegation-reason">${reasonKeys.map(key=>`<option value="${key}">${escapeHtml(DELEGATION_REASONS[key])}</option>`).join('')}</select></div><div class="hetk-user-field"><label>Boshlanish sanasi *</label><input id="hetk-delegation-start" type="date" value="${dateKey()}"></div><div class="hetk-user-field hetk-delegation-end-choice"><label>Tugash muddati</label><label class="hetk-delegation-unknown"><input id="hetk-delegation-end-unknown" type="checkbox" checked><span>Tugash sanasi noma’lum</span></label></div><div id="hetk-delegation-end-wrap" class="hetk-user-field" hidden><label>Tugash sanasi *</label><input id="hetk-delegation-end" type="date" value="${dateKey(tomorrow)}" disabled></div></div><div class="hetk-user-field hetk-delegation-justification"><label>Asoslovchi izoh / hujjat *</label><textarea id="hetk-delegation-justification" placeholder="Buyruq raqami, tibbiy ma’lumotnoma yoki boshqa aniq asos"></textarea></div></div><div class="hetk-user-editor-foot"><button type="button" class="hetk-user-cancel" data-close-delegation>Bekor qilish</button><button type="button" id="hetk-delegation-save" class="hetk-user-save"><i class="fas fa-save"></i> Vaqtincha topshirish</button></div></div></div>`);
    document.querySelectorAll('[data-close-delegation]').forEach(el=>el.addEventListener('click',closeDelegationDialog));
    byId('hetk-delegation-end-unknown').addEventListener('change',event=>{const unknown=event.target.checked,wrap=byId('hetk-delegation-end-wrap'),input=byId('hetk-delegation-end');wrap.hidden=unknown;input.disabled=unknown;});
    byId('hetk-delegation-save').addEventListener('click',()=>saveDelegation(target));
  }
  async function saveDelegation(target){
    const delegateUid=byId('hetk-delegation-user').value,reason=byId('hetk-delegation-reason').value,startDate=byId('hetk-delegation-start').value,endUnknown=byId('hetk-delegation-end-unknown').checked,endDate=endUnknown?'':byId('hetk-delegation-end').value,justification=String(byId('hetk-delegation-justification').value||'').trim();
    if(!delegateUid||!reason||!startDate||(!endUnknown&&!endDate)||!justification) return delegationMessage('error','Barcha majburiy maydonlarni to‘ldiring.');
    if(target.gender==='male'&&['maternity_leave','childcare_leave'].includes(reason)) return delegationMessage('error','Erkak hodim uchun bu ta’til asosini tanlab bo‘lmaydi.');
    if(endDate&&endDate<startDate) return delegationMessage('error','Tugash sanasi boshlanish sanasidan oldin bo‘lishi mumkin emas.');
    if(activeDelegationForAbsent(target.uid)||activeDelegationForDelegate(delegateUid)) return delegationMessage('error','Tanlangan hodimlardan birida faol vaqtinchalik topshiriq mavjud.');
    const delegate=teamUsersCache[delegateUid]||{},manager=actualManagerAccount(),ref=databaseRef.ref('TemporaryDelegations').push(),row={id:ref.key,absentUid:target.uid,absentName:target.fullName||target.login||'Hodim',delegateUid,delegateName:delegate.fullName||delegate.login||'Hodim',reason,reasonLabel:DELEGATION_REASONS[reason],justification,startDate,endDate,endDateUnknown:endUnknown,status:'active',assignedByUid:manager.uid,assignedByName:manager.fullName||manager.login||'Rahbar',assignedByRole:manager.role,createdAt:Date.now()};
    const btn=byId('hetk-delegation-save');setBusy(btn,true,'Saqlanmoqda...');
    try{
      await ref.set(row);
      activeDelegationsCache[ref.key]=row;
      refreshTeamUI(target.uid);
      if(window.HETKData)await window.HETKData.syncDelegation(row,true);
      await notifyDelegationUsers(row,'delegation_started');
      closeDelegationDialog();
    }
    catch(e){delegationMessage('error','Saqlab bo‘lmadi: '+friendlyAuthError(e));setBusy(btn,false);}
  }
  async function endDelegation(id){
    const row=activeDelegationsCache[id];if(!row)return;
    const target=teamUsersCache[row.absentUid]&&Object.assign({uid:row.absentUid},teamUsersCache[row.absentUid]);
    if(!(target&&(canAssignDelegation(target)||(baseCurrentAccount&&baseCurrentAccount.uid===row.absentUid)))) return;
    if(!confirm('Vaqtinchalik vakolatni yakunlaysizmi?')) return;
    const actor=actualManagerAccount(),endedAt=Date.now();
    await databaseRef.ref('TemporaryDelegations/'+id).update({status:'ended',endedAt,endedByUid:actor.uid,endedByName:actor.fullName||actor.login||'Hodim'});
    activeDelegationsCache[id]=Object.assign({},row,{status:'ended',endedAt,endedByUid:actor.uid,endedByName:actor.fullName||actor.login||'Hodim'});
    refreshTeamUI(row.absentUid);
    if(window.HETKData)await window.HETKData.syncDelegation(row,false);
    await notifyDelegationUsers(row,'delegation_ended');
  }
  async function notifyDelegationUsers(row,action){
    const id=databaseRef.ref('UserNotifications').push().key,started=action==='delegation_started',payload={id,kind:'activity',action,read:false,title:started?`${row.absentName} vazifasi vaqtincha topshirildi`:`${row.absentName} bo‘yicha vaqtinchalik vakolat yakunlandi`,commentText:`O‘rinbosar: ${row.delegateName}. Asos: ${row.reasonLabel}. ${row.justification||''}`,createdAt:Date.now(),expiresAt:Date.now()+180*24*60*60*1000};
    const recipients=Array.from(new Set([row.absentUid,row.delegateUid,row.assignedByUid].filter(Boolean))),updates={};recipients.forEach(uid=>updates[`UserNotifications/${uid}/${id}`]=payload);await databaseRef.ref().update(updates);if(window.HETKPush&&typeof window.HETKPush.safeSendToUsers==='function')await window.HETKPush.safeSendToUsers(recipients,'notifications',payload.title,payload.commentText,{action});
  }

  async function runAccessIndexMigration(){
    const btn=byId('hetk-build-access-index');
    if(!window.HETKData)return alert('Hududiy indeks moduli yuklanmadi. Sahifani yangilang.');
    if(!confirm('Mavjud hodimlar va elementlar uchun hududiy xavfsizlik indeksini yangilaysizmi? Ma’lumotlar o‘chmaydi. Jarayon tugaguncha sahifani yopmang.'))return;
    setBusy(btn,true,'Indeks tayyorlanmoqda...');
    try{
      const result=await window.HETKData.migrate((done,total)=>{const span=btn&&btn.querySelector('span');if(span)span.textContent=`Indeks: ${done}/${total}`;});
      alert(`Hududiy indeks tayyor. ${result.userCount} ta hodim va ${result.tpCount} ta element qayta indekslandi. Endi database.rules.json qoidalarini Firebase Console’da nashr qilish mumkin.`);
    }catch(error){alert('Indeks yaratilmadi: '+friendlyAuthError(error));}
    finally{setBusy(btn,false);const span=btn&&btn.querySelector('span');if(span)span.textContent='Hududiy xavfsizlik indeksini yangilash';}
  }

  function renderEmployeesManager(account){
    const pane=document.querySelector('[data-profile-pane="employees"]');
    if(!pane) return;
    const canCreate=hasPermission('createUsers', account) && getCreatableRoles().length>0;
    const canPerm=hasPermission('managePermissions', account);
    const canManageZones=canManageWorkZones();
    pane.innerHTML=`
      <div class="hetk-team-wrap">
        <div class="hetk-team-toolbar">
          <div>
            <h3>Hodimlar va ruxsatlar</h3>
            <p>Lavozim, hudud va papkalarga kirish huquqlarini boshqarish.</p>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap">
            ${(account.rootAccess||account.role==='super_admin') ? '<button id="hetk-build-access-index" class="hetk-team-add" type="button"><i class="fas fa-shield-alt"></i><span>Hududiy xavfsizlik indeksini yangilash</span></button>' : ''}
            ${(account.rootAccess||account.role==='super_admin') ? '<button id="hetk-qr-identity-refresh" class="hetk-team-add" type="button"><i class="fas fa-sync-alt"></i><span>QR rasmi va TET/ShET ni yangilash</span></button>' : ''}
            ${isSafetyOfficer(account) ? '<button id="hetk-qr-batch-open" class="hetk-team-add hetk-qr-batch-open" type="button"><i class="fas fa-qrcode"></i><span>QR kodlarni chiqarish</span></button>' : ''}
            ${canManageZones ? '<button id="hetk-manage-workzones" class="hetk-team-add" type="button"><i class="fas fa-hard-hat"></i><span>U/J larni boshqarish</span></button>' : ''}
            ${canCreate ? '<button id="hetk-add-user" class="hetk-team-add" type="button"><i class="fas fa-user-plus"></i><span>Yangi hodim / admin</span></button>' : ''}
          </div>
        </div>
        ${canPerm && !canCreate ? '<div class="hetk-team-info"><i class="fas fa-shield-alt"></i> Sizga quyi lavozimdagi hodimlarning papka ruxsatlarini o‘zgartirish huquqi berilgan.</div>' : ''}
        <div class="hetk-team-layout">
          <section class="hetk-team-list-card">
            <div class="hetk-team-search"><i class="fas fa-search"></i><input id="hetk-team-search" placeholder="Hodimni qidirish..."></div>
            ${isSafetyOfficer(account) ? `<div class="hetk-safety-filters"><select id="hetk-safety-filter"><option value="all">Barcha ruxsatnomalar</option><option value="newPosition">Yangi lavozim</option><option value="expired">Muddati o‘tgan</option><option value="10">10 kun ichida</option><option value="30">30 kun ichida</option><option value="90">90 kun ichida</option><option value="valid">Amaldagi</option><option value="none">Muddat kiritilmagan</option></select><select id="hetk-safety-group-filter"><option value="all">Barcha XTB guruhlar</option>${SAFETY_GROUPS.map(g=>`<option value="${g}">${g} guruh</option>`).join('')}</select></div>` : ''}
            <div class="hetk-team-count" id="hetk-team-count">Yuklanmoqda...</div>
            <div class="hetk-team-list" id="hetk-team-list"></div>
          </section>
          <section class="hetk-team-detail-card" id="hetk-team-detail">
            <div class="hetk-team-empty"><i class="fas fa-user-shield"></i><h4>Hodimni tanlang</h4><p>Ma’lumot va ruxsatlarni ko‘rish uchun chap tomondan hodimni tanlang.</p></div>
          </section>
        </div>
      </div>
      <div id="hetk-user-editor" class="hetk-user-editor" hidden>
        <div class="hetk-user-editor-backdrop" data-close-user-editor></div>
        <div class="hetk-user-editor-sheet">
          <div class="hetk-user-editor-head">
            <div><h3 id="hetk-user-editor-title">Yangi hodim / admin</h3><p id="hetk-user-editor-subtitle">Lavozim va ruxsat etilgan hududlarni belgilang.</p></div>
            <button type="button" class="hetk-user-editor-close" data-close-user-editor><i class="fas fa-times"></i></button>
          </div>
          <div class="hetk-user-editor-body">
            <div id="hetk-user-editor-message" class="hetk-user-editor-message"></div>
            <div class="hetk-user-form-grid">
              <div class="hetk-user-field"><label>F.I.Sh *</label><input id="hetk-user-fullname" placeholder="To‘liq ism-sharif"></div>
              <div class="hetk-user-field"><label>Telefon *</label><input id="hetk-user-phone" inputmode="tel" autocomplete="tel" placeholder="+998 ..."></div>
              <div class="hetk-user-field"><label>Jinsi *</label><select id="hetk-user-gender"><option value="male">Erkak</option><option value="female">Ayol</option></select></div>
              <div class="hetk-user-field"><label>Login *</label><input id="hetk-user-login" placeholder="Masalan: xatirchi.master"></div>
              <div class="hetk-user-field" style="grid-column:1/-1"><label for="hetk-user-role">Lavozim *</label>
                <input type="search" id="hetk-role-search" autocomplete="off" aria-label="Lavozim yoki xizmatni qidirish" placeholder="Lavozim yoki xizmatni qidiring">
                <div id="hetk-role-results" hidden></div>
                <select id="hetk-user-role" aria-describedby="hetk-role-full"></select><small id="hetk-role-full" style="display:block;overflow-wrap:anywhere"></small></div>
              <div id="hetk-service-wrap" class="hetk-user-field" style="grid-column:1/-1;display:none"><label for="hetk-service-select">Filial xizmati yoki bo‘limi</label><select id="hetk-service-select"></select><small id="hetk-service-hint" style="display:block;overflow-wrap:anywhere"></small></div>
              <div class="hetk-user-field hetk-create-password"><label>Vaqtinchalik parol *</label><input id="hetk-user-password" type="password" placeholder="Kamida 6 ta belgi"></div>
              <div class="hetk-user-field hetk-create-password"><label>Parolni takrorlang *</label><input id="hetk-user-password2" type="password" placeholder="Parolni qayta kiriting"></div>
            </div>
            <div id="hetk-user-workzone-section" class="hetk-user-workzone-section" hidden>
              <div class="hetk-user-folder-title">
                <div>
                  <h4><i class="fas fa-hard-hat"></i> Ustalik joyi (U/J)</h4>
                  <p id="hetk-user-workzone-help">Master va elektromontyor doim bitta U/J ga bog‘lanadi.</p>
                </div>
              </div>
              <div class="hetk-workzone-grid">
                <div class="hetk-user-field">
                  <label id="hetk-user-workzone-field-label">U/J ni tanlang *</label>
                  <select id="hetk-user-workzone-select" hidden aria-hidden="true"></select>
                  <button type="button" id="hetk-user-workzone-tree-button" class="hetk-workzone-tree-button">
                    <span><i class="fas fa-sitemap"></i><b id="hetk-user-workzone-tree-label">U/J ni tanlang</b></span>
                    <i class="fas fa-chevron-down"></i>
                  </button>
                  <div id="hetk-user-workzone-tree-panel" class="hetk-workzone-tree-panel" hidden>
                    <div class="hetk-workzone-tree-search"><i class="fas fa-search"></i><input id="hetk-user-workzone-tree-search" placeholder="Hudud yoki U/J nomini qidiring..."></div>
                    <div id="hetk-user-workzone-tree" class="hetk-workzone-tree"></div>
                  </div>
                </div>
                <div id="hetk-user-workzone-new-wrap" class="hetk-user-field" hidden>
                  <label>Yangi U/J nomi *</label>
                  <input id="hetk-user-workzone-new-name" placeholder="Masalan: Zarafshon U/J">
                  <label style="margin-top:10px">U/J turi *</label>
                  <select id="hetk-user-workzone-new-type"><option value="standard">Oddiy U/J</option><option value="construction">Qurilish U/J</option></select>
                </div>
              </div>
              <div id="hetk-user-workzone-current" class="hetk-workzone-current"></div>
            </div>
            <div class="hetk-user-folder-section">
              <div class="hetk-user-folder-title"><div><h4><i class="fas fa-folder-tree"></i> Papka / hudud ruxsati</h4><p>Tanlangan papka va uning ichidagi barcha pastki papkalar ko‘rinadi.</p></div><span id="hetk-selected-folder-count">0 ta tanlangan</span></div>
              <p id="hetk-duty-folder-hint" hidden style="margin:6px 0;color:var(--text-secondary,#617286);font-size:13px">Navbatchi elektromontyor: faqat bitta tuman yoki shahar ShET/RES papkasini tanlang. U/J talab qilinmaydi.</p>
              <div class="hetk-team-search" style="margin:10px 0"><i class="fas fa-search"></i><input id="hetk-user-folder-search" placeholder="Papka nomini qidirish..."></div>
              <div id="hetk-user-folder-tree" class="hetk-user-folder-tree"></div>
            </div>
          </div>
          <div class="hetk-user-editor-foot">
            <button type="button" class="hetk-user-cancel" data-close-user-editor>Bekor qilish</button>
            <button type="button" id="hetk-user-save" class="hetk-user-save"><i class="fas fa-save"></i> Saqlash</button>
          </div>
        </div>
      </div>
      <div id="hetk-workzone-editor" class="hetk-user-editor" hidden>
        <div class="hetk-user-editor-backdrop" data-close-workzone-editor></div>
        <div class="hetk-user-editor-sheet">
          <div class="hetk-user-editor-head">
            <div><h3>Ustalik joylarini boshqarish</h3><p>U/J hududlari va mas’ul Masterini mavjud hodimlardan belgilang.</p></div>
            <button type="button" class="hetk-user-editor-close" data-close-workzone-editor><i class="fas fa-times"></i></button>
          </div>
          <div class="hetk-user-editor-body">
            <div id="hetk-workzone-editor-message" class="hetk-user-editor-message"></div>
            <div class="hetk-user-form-grid">
              <div class="hetk-user-field"><label>U/J ni tanlang *</label><select id="hetk-workzone-manage-select" hidden aria-hidden="true"></select><button type="button" id="hetk-workzone-manage-tree-button" class="hetk-workzone-tree-button"><span><i class="fas fa-sitemap"></i><b id="hetk-workzone-manage-tree-label">U/J ni tanlang</b></span><i class="fas fa-chevron-down"></i></button><div id="hetk-workzone-manage-tree-panel" class="hetk-workzone-tree-panel" hidden><div class="hetk-workzone-tree-search"><i class="fas fa-search"></i><input id="hetk-workzone-manage-tree-search" placeholder="Viloyat, tuman yoki U/J ni qidiring..."></div><div id="hetk-workzone-manage-tree" class="hetk-workzone-tree"></div></div></div>
              <div class="hetk-user-field"><label>U/J nomi *</label><input id="hetk-workzone-manage-name" placeholder="Masalan: Zarafshon U/J"></div>
              <div class="hetk-user-field"><label>U/J turi *</label><select id="hetk-workzone-manage-type"><option value="standard">Oddiy U/J</option><option value="construction">Qurilish U/J</option></select></div>
              <div class="hetk-user-field"><label>Mas’ul usta</label><select id="hetk-workzone-manage-master" hidden aria-hidden="true"></select><button type="button" id="hetk-workzone-master-tree-button" disabled class="hetk-workzone-tree-button"><span><i class="fas fa-user-hard-hat"></i><b id="hetk-workzone-master-tree-label">Hodimni tanlang</b></span><i class="fas fa-chevron-down"></i></button><div id="hetk-workzone-master-tree-panel" class="hetk-workzone-tree-panel" hidden><div class="hetk-workzone-tree-search"><i class="fas fa-search"></i><input id="hetk-workzone-master-tree-search" placeholder="Hodim, lavozim yoki hududni qidiring..."></div><div id="hetk-workzone-master-tree" class="hetk-workzone-master-tree"></div></div></div>
            </div>
            <div class="hetk-user-folder-section">
              <div class="hetk-user-folder-title"><div><h4><i class="fas fa-folder-tree"></i> U/J xizmat ko‘rsatadigan papkalar</h4><p>Bir U/J ga ko‘p papka, bitta papkaga bir nechta U/J biriktirish mumkin.</p></div><span id="hetk-workzone-folder-count">0 ta tanlangan</span></div>
              <div class="hetk-team-search" style="margin:10px 0"><i class="fas fa-search"></i><input id="hetk-workzone-folder-search" placeholder="Papka nomini qidirish..."></div>
              <div id="hetk-workzone-folder-tree" class="hetk-user-folder-tree"></div>
            </div>
          </div>
          <div class="hetk-user-editor-foot">
            <button type="button" class="hetk-user-cancel" data-close-workzone-editor>Bekor qilish</button>
            <button type="button" id="hetk-workzone-save" class="hetk-user-save"><i class="fas fa-save"></i> U/J ni saqlash</button>
          </div>
        </div>
      </div>`;

    const bindUid=String((baseCurrentAccount&&baseCurrentAccount.uid)||(currentAccount&&currentAccount.uid)||'');
    if(teamDataBoundUid!==bindUid){
      if(usersTeamRef) usersTeamRef.off('value');
      if(foldersTeamRef) foldersTeamRef.off('value');
      if(workZonesTeamRef) workZonesTeamRef.off('value');
      if(delegationsTeamRef) delegationsTeamRef.off('value');
      usersTeamRef=window.HETKData ? null : databaseRef.ref('users');
      foldersTeamRef=databaseRef.ref('Folders');
      workZonesTeamRef=databaseRef.ref('WorkZones');
      delegationsTeamRef=databaseRef.ref('TemporaryDelegations');
      teamDataBoundUid=bindUid;
      const applyTeamUsers=snap=>{
        teamUsersCache=snap.val() || {};
        if(selectedTeamUid && !teamUsersCache[selectedTeamUid]) selectedTeamUid=null;
        scheduleTeamUiRefresh(true,communicationTab==='chats');
      };
      // readUsers(false): shu sessiyada mavjud kesh bo'lsa qayta o'qimaydi.
      if(window.HETKData)window.HETKData.readUsers(false).then(applyTeamUsers).catch(error=>{console.error('SCOPED USERS LOAD ERROR',error);});
      else usersTeamRef.on('value',applyTeamUsers);
      foldersTeamRef.on('value', snap => {
        teamFoldersCache=snap.val() || {};
        scheduleTeamUiRefresh(true,communicationTab==='chats');
        const editor=byId('hetk-user-editor');
        if(editor&&!editor.hidden) renderUserFolderPicker(getEditorSelectedFolders());
      });
      workZonesTeamRef.on('value', snap => {
        teamWorkZonesCache=snap.val() || {};
        Object.keys(teamWorkZonesCache).forEach(id => { if(teamWorkZonesCache[id]) teamWorkZonesCache[id].id=id; });
        scheduleTeamUiRefresh(true,communicationTab==='chats');
        const editor=byId('hetk-user-editor');
        if(editor&&!editor.hidden) refreshWorkZoneEditor();
        if(byId('hetk-workzone-editor')&&!byId('hetk-workzone-editor').hidden) renderWorkZoneManagerTree();
      });
      delegationsTeamRef.on('value',snap=>{
        activeDelegationsCache=snap.val()||{};
        scheduleTeamUiRefresh(true,false);
      });
    }else{
      // Oyna qayta chizildi, ammo Firebase'dan qayta yuklamaymiz.
      scheduleTeamUiRefresh(true,communicationTab==='chats');
    }
    const search=byId('hetk-team-search');
    if(search) search.addEventListener('input',()=>{clearTimeout(teamSearchTimer);teamSearchTimer=setTimeout(renderTeamList,220);});
    const safetyFilter=byId('hetk-safety-filter'); if(safetyFilter) safetyFilter.addEventListener('change',renderTeamList);
    const safetyGroupFilter=byId('hetk-safety-group-filter'); if(safetyGroupFilter) safetyGroupFilter.addEventListener('change',renderTeamList);
    const add=byId('hetk-add-user');
    if(add) add.addEventListener('click', openCreateUserEditor);
    const buildIndex=byId('hetk-build-access-index');
    if(buildIndex)buildIndex.addEventListener('click',runAccessIndexMigration);
    const identityRefresh=byId('hetk-qr-identity-refresh');
    if(identityRefresh)identityRefresh.addEventListener('click',repairPublicPermitIdentity);
    const qrBatch=byId('hetk-qr-batch-open');
    if(qrBatch)qrBatch.addEventListener('click',openQrBatch);
    const manageZones=byId('hetk-manage-workzones');
    if(manageZones) manageZones.addEventListener('click',openWorkZoneManager);
    document.querySelectorAll('[data-close-user-editor]').forEach(el => el.addEventListener('click', closeUserEditor));
    const roleSelect=byId('hetk-user-role');
    if(roleSelect) roleSelect.addEventListener('change', () => { showFullRole(roleSelect); refreshWorkZoneEditor(); });
    const zoneSelect=byId('hetk-user-workzone-select');
    if(zoneSelect) zoneSelect.addEventListener('change', () => handleWorkZoneSelectionChange());
    const zoneTreeButton=byId('hetk-user-workzone-tree-button');
    if(zoneTreeButton) zoneTreeButton.addEventListener('click',()=>{
      if(zoneTreeButton.disabled)return;
      const panel=byId('hetk-user-workzone-tree-panel');if(!panel)return;
      panel.hidden=!panel.hidden;
      zoneTreeButton.classList.toggle('open',!panel.hidden);
      if(!panel.hidden){renderWorkZoneTree();const input=byId('hetk-user-workzone-tree-search');if(input)setTimeout(()=>input.focus(),30);}
    });
    const zoneTreeSearch=byId('hetk-user-workzone-tree-search');
    if(zoneTreeSearch) zoneTreeSearch.addEventListener('input',()=>renderWorkZoneTree());
    const folderSearch=byId('hetk-user-folder-search');
    if(folderSearch) folderSearch.addEventListener('input', () => renderUserFolderPicker());
    const save=byId('hetk-user-save');
    if(save) save.addEventListener('click', saveUserEditor);
    document.querySelectorAll('[data-close-workzone-editor]').forEach(el=>el.addEventListener('click',closeWorkZoneManager));
    const manageSelect=byId('hetk-workzone-manage-select');
    if(manageSelect) manageSelect.addEventListener('change',()=>loadWorkZoneManager(manageSelect.value));
    const manageTreeButton=byId('hetk-workzone-manage-tree-button');
    if(manageTreeButton) manageTreeButton.addEventListener('click',()=>{const panel=byId('hetk-workzone-manage-tree-panel');if(!panel)return;panel.hidden=!panel.hidden;manageTreeButton.classList.toggle('open',!panel.hidden);if(!panel.hidden){renderWorkZoneManagerTree();const input=byId('hetk-workzone-manage-tree-search');if(input)setTimeout(()=>input.focus(),30);}});
    const manageTreeSearch=byId('hetk-workzone-manage-tree-search');
    if(manageTreeSearch) manageTreeSearch.addEventListener('input',()=>renderWorkZoneManagerTree());
    const masterTreeButton=byId('hetk-workzone-master-tree-button');
    if(masterTreeButton) masterTreeButton.addEventListener('click',()=>{const panel=byId('hetk-workzone-master-tree-panel');if(!panel)return;panel.hidden=!panel.hidden;masterTreeButton.classList.toggle('open',!panel.hidden);if(!panel.hidden){renderWorkZoneMasterTree();const input=byId('hetk-workzone-master-tree-search');if(input)setTimeout(()=>input.focus(),30);}});
    const masterTreeSearch=byId('hetk-workzone-master-tree-search');
    if(masterTreeSearch) masterTreeSearch.addEventListener('input',renderWorkZoneMasterTree);
    const manageSearch=byId('hetk-workzone-folder-search');
    if(manageSearch) manageSearch.addEventListener('input',()=>renderWorkZoneFolderPicker());
    const manageSave=byId('hetk-workzone-save');
    if(manageSave) manageSave.addEventListener('click',saveWorkZoneManager);
  }

  function getVisibleUsers(){
    const q=String((byId('hetk-team-search') && byId('hetk-team-search').value) || '').trim().toLowerCase();
    const permitFilter=String((byId('hetk-safety-filter')&&byId('hetk-safety-filter').value)||'all');
    const groupFilter=String((byId('hetk-safety-group-filter')&&byId('hetk-safety-group-filter').value)||'all');
    return Object.keys(teamUsersCache).map(uid => Object.assign({uid},teamUsersCache[uid] || {})).filter(u=>u.role!=='unassigned'&&u.role!=='super_admin'&&u.rootAccess!==true).filter(canViewTarget).map(u=>{u.__permitState=permitState(u);return u;}).filter(u => {
      if(q){
        const roots=accountFolderRoots(u);
        const paths=roots.map(id=>folderPath(id)).join(' ');
        if(![u.fullName,getRoleLabel(u),roleSearchAliases(u),teamDepartments(u,teamUserPlacementFolder(u)).map(pair=>pair[1]).join(" "),u.region,u.workZoneName,paths].join(' ').toLowerCase().includes(q)) return false;
      }
      if((groupFilter!=='all'||permitFilter!=='all') && PERMIT_EXEMPT_ROLES.has(u.role)) return false;
      if(groupFilter!=='all' && effectiveSafetyGroup(u)!==groupFilter) return false;
      if(permitFilter!=='all'){
        const st=u.__permitState;
        if(permitFilter==='expired' && st.kind!=='expired') return false;
        if(permitFilter==='none' && st.kind!=='none') return false;
        if(permitFilter==='newPosition'&&st.kind!=='newPosition')return false;
        if(permitFilter==='valid' && ([u.safety?.exam1,u.safety?.exam2].some(pendingPosition)||st.kind==='expired'||st.kind==='none'||st.kind==='newPosition')) return false;
        if(['10','30','90'].includes(permitFilter)){
          const limit=Number(permitFilter);
          if(st.days===null || st.kind==='expired' || st.days>limit) return false;
        }
      }
      return true;
    }).sort((a,b) => {
      if(isSafetyOfficer(currentAccount)){
        const ax=a.__permitState, bx=b.__permitState;
        const av=ax.kind==='expired'?-1:(ax.days===null?999999:ax.days);
        const bv=bx.kind==='expired'?-1:(bx.days===null?999999:bx.days);
        if(av!==bv) return av-bv;
      }
      if(a.uid === currentAccount.uid) return -1;
      if(b.uid === currentAccount.uid) return 1;
      return Number(b.level||0)-Number(a.level||0) || String(a.fullName||'').localeCompare(String(b.fullName||''));
    });
  }

  function folderChainIds(folderId){
    const chain=[];
    let cur=folderId,guard=0;
    while(cur && cur!=='root' && teamFoldersCache[cur] && guard<100){
      chain.unshift(cur);
      cur=teamFoldersCache[cur].parentId;
      guard++;
    }
    return chain;
  }

  function commonFolderForIds(ids){
    const chains=(ids||[]).filter(id=>teamFoldersCache[id]).map(folderChainIds);
    if(!chains.length) return '__root__';
    let common='__root__';
    const min=Math.min(...chains.map(c=>c.length));
    for(let i=0;i<min;i++){
      const id=chains[0][i];
      if(chains.every(c=>c[i]===id)) common=id;
      else break;
    }
    return common;
  }

  function teamUserPlacementFolder(u){
    if(u.rootAccess) return '__root__';
    let roots=[];
    if(u.role!=='duty_electrician' && u.workZoneId && teamWorkZonesCache[u.workZoneId]) roots=workZoneRoots(teamWorkZonesCache[u.workZoneId]);
    if(!roots.length) roots=accountFolderRoots(u);
    return commonFolderForIds(roots);
  }

  function isBranchFolder(id){
    return isBranchName(teamFoldersCache[id]?.name);
  }

  function branchService(user,atBranch){
    const assigned=serviceByRole[user.role];
    if(assigned==='district'||user.workZoneId||user.workZoneName) return '';
    if(atBranch && Object.prototype.hasOwnProperty.call(branchServices,user.branchService)) return user.branchService;
    if(assigned==='general') return '';
    return assigned || (atBranch && branchDefaults[user.role]) || '';
  }

  function teamDepartments(u,placementId){
    const atBranch=isBranchFolder(placementId);
    if(!atBranch && districtOrCityFolderId(placementId)) return [];
    const key=branchService(u,atBranch);
    if(!key) return u.role==='general_operator' ? [['management',parentTitles.management]] : [];
    const group=serviceGroup(key);
    return [[group,parentTitles[group]],[key,branchServices[key]]];
  }

  function employeeOrganizationPath(u){
    if(!u) return 'Hudud biriktirilmagan';
    if(u.rootAccess) return 'Barcha hududlar';
    const roots=accountFolderRoots(u);
    let text=roots.map(id=>folderPath(id)).filter(Boolean).join(' · ');
    if(!text) text=u.region || 'Hudud biriktirilmagan';
    if(u.role!=='duty_electrician' && u.workZoneName && !text.toLowerCase().includes(String(u.workZoneName).toLowerCase())) text+=' → '+u.workZoneName;
    const path=teamDepartments(u,teamUserPlacementFolder(u));
    if(path.length) text+=' → '+path.map(pair=>pair[1]).join(' → ');
    else if(DISPATCHER_GROUP_ROLES.has(u.role)) text+=' → Dispetcherlik';
    else if(u.role==='duty_electrician') text+=' → Navbatchi elektromontyorlar';
    else if(ASKUE_DEPARTMENT_ROLES.has(u.role)) text+=' → ASKUE bo‘limi';
    return text;
  }

  function buildTeamTree(users){
    const nodes={__root__:{id:'__root__',name:'Tashkilot',type:'root',parent:null,children:new Set(),users:[],count:0}};
    function ensureFolder(id){
      if(!id || id==='__root__') return nodes.__root__;
      if(nodes[id]) return nodes[id];
      const f=teamFoldersCache[id];
      if(!f) return nodes.__root__;
      const parentId=(f.parentId && f.parentId!=='root' && teamFoldersCache[f.parentId]) ? f.parentId : '__root__';
      // Hodimlar daraxtida oddiy papkalar faqat tuman/shahargacha ko‘rinadi.
      // Undan ichkaridagi PS va boshqa texnik papkalar yashiriladi; hodimlar esa
      // tuman/shahar ostidagi tegishli sintetik guruhda (U/J, Dispetcherlik va h.k.) qoladi.
      const districtId=districtOrCityFolderId(id);
      if(districtId && districtId!==id) return ensureFolder(districtId);
      const parent=ensureFolder(parentId);
      nodes[id]={id,name:f.name||'Papka',type:'folder',parent:parent.id,children:new Set(),users:[],count:0};
      parent.children.add(id);
      return nodes[id];
    }
    function section(parent,key,name){
      const id='__'+key+'__'+parent.id;
      if(!nodes[id]){
        nodes[id]={id,name,type:parentTitles[key]?key:'service',parent:parent.id,children:new Set(),users:[],count:0};
        parent.children.add(id);
      }
      return nodes[id];
    }
    users.forEach(u=>{
      const placementId=teamUserPlacementFolder(u);
      let parent=ensureFolder(placementId);
      const path=teamDepartments(u,placementId);
      if(path.length){
        for(const [key,name] of path) parent=section(parent,key,name);
      }else if(DISPATCHER_GROUP_ROLES.has(u.role)){
        const dkey='__dispatcher__'+parent.id;
        if(!nodes[dkey]){nodes[dkey]={id:dkey,name:'Dispetcherlik',type:'dispatcher',parent:parent.id,children:new Set(),users:[],count:0};parent.children.add(dkey);}
        parent=nodes[dkey];
      }else if(u.role==='duty_electrician'){
        // Navbatchi elektromontyor tuman/shahar RES/ShET papkasida turadi,
        // U/J bo'yicha guruhlanmaydi.
        const districtId=districtOrCityFolderId(placementId);
        if(districtId)parent=ensureFolder(districtId);
        const dutyKey='__duty_electricians__'+parent.id;
        if(!nodes[dutyKey]){nodes[dutyKey]={id:dutyKey,name:'Navbatchi elektromontyorlar',type:'duty_electricians',parent:parent.id,children:new Set(),users:[],count:0};parent.children.add(dutyKey);}
        parent=nodes[dutyKey];
      }else if(ASKUE_DEPARTMENT_ROLES.has(u.role)){
        const akey='__askue__'+parent.id;
        if(!nodes[akey]){nodes[akey]={id:akey,name:'ASKUE bo‘limi',type:'askue',parent:parent.id,children:new Set(),users:[],count:0};parent.children.add(akey);}
        parent=nodes[akey];
      }else if(u.workZoneName){
        const zkey='__zone__'+String(u.workZoneId || u.workZoneName).replace(/[^a-zA-Z0-9_-]/g,'_');
        if(!nodes[zkey]){
          nodes[zkey]={id:zkey,name:u.workZoneName,type:'zone',parent:parent.id,children:new Set(),users:[],count:0};
          parent.children.add(zkey);
        }
        parent=nodes[zkey];
      }else{
        const districtId=districtOrCityFolderId(placementId);
        if(districtId){
          parent=ensureFolder(districtId);
          const rkey='__res_staff__'+parent.id;
          if(!nodes[rkey]){nodes[rkey]={id:rkey,name:'RES hodimlari',type:'res_staff',parent:parent.id,children:new Set(),users:[],count:0};parent.children.add(rkey);}
          parent=nodes[rkey];
        }
      }
      parent.users.push(u);
    });
    function countNode(id){
      const n=nodes[id];
      if(!n) return 0;
      let c=n.users.length;
      Array.from(n.children).forEach(ch=>{c+=countNode(ch);});
      n.count=c;
      return c;
    }
    countNode('__root__');
    return nodes;
  }

  function teamTreeIcon(node){
    if(node.type==='service') return 'fa-sitemap';
    if(node.type==='production') return 'fa-industry';
    if(node.type==='management') return 'fa-briefcase';
    if(node.type==='dispatcher') return 'fa-headset';
    if(node.type==='duty_electricians') return 'fa-user-clock';
    if(node.type==='askue') return 'fa-bolt';
    if(node.type==='res_staff') return 'fa-users-cog';
    if(node.type==='zone') return 'fa-hard-hat';
    if(node.type==='root') return 'fa-sitemap';
    const f=teamFoldersCache[node.id] || {};
    const name=String(f.name||node.name||'').toLowerCase();
    if(name.includes('respubl') || name.includes("o'zbekiston") || name.includes('ozbekiston')) return 'fa-globe-asia';
    if(name.includes('viloyat') || name.includes('hf')) return 'fa-map-marked-alt';
    if(name.includes('tuman') || name.includes('tet')) return 'fa-building';
    if(name.includes('shahar')) return 'fa-city';
    return 'fa-folder';
  }

  function renderTeamUserRow(u,depth){
    const selected=selectedTeamUid===u.uid ? ' selected' : '';
    return `<button class="hetk-team-user hetk-team-tree-user${selected}" style="--team-depth:${depth}" type="button" data-team-uid="${escapeAttr(u.uid)}">
      <span class="hetk-team-user-avatar"><img src="${escapeAttr(accountAvatarUrl(u))}" alt=""></span>
      <span class="hetk-team-user-main"><b>${escapeHtml(u.fullName || 'Nomsiz hodim')}</b><small>${escapeHtml(getRoleLabel(u))}</small></span>
      <span class="hetk-team-user-side">${PERMIT_EXEMPT_ROLES.has(u.role)?'':`<span class="hetk-team-safety-badge ${(u.__permitState||permitState(u)).kind}">XTB ${escapeHtml(effectiveSafetyGroup(u))}</span>`}<span class="hetk-team-user-state ${u.active===false?'off':'on'}">${u.active===false?'Nofaol':'Faol'}</span></span>
    </button>`;
  }

  function renderTeamTreeNode(nodes,id,depth,searching){
    const node=nodes[id];
    if(!node || !node.count) return '';
    const order={management:0,production:1,res_staff:0};
    const children=Array.from(node.children).filter(cid=>nodes[cid]?.count).sort((a,b)=>{
      return (order[nodes[a].type]??2)-(order[nodes[b].type]??2) || nodes[a].name.localeCompare(nodes[b].name,'uz');
    });
    const users=node.users.slice().sort((a,b)=>Number(b.level||0)-Number(a.level||0) || String(a.fullName||'').localeCompare(String(b.fullName||'')));
    const expanded=searching || teamTreeExpanded.has(id);
    const hasChildren=children.length || users.length;
    let html='';
    if(id!=='__root__'){
      html+=`<button type="button" class="hetk-team-tree-node ${node.type}" ${hasChildren?'data-team-tree-toggle="'+escapeAttr(id)+'"':'disabled'} style="--team-depth:${depth}">
        <i class="fas ${hasChildren ? (expanded?'fa-chevron-down':'fa-chevron-right') : 'fa-minus'} hetk-team-tree-arrow"></i>
        <i class="fas ${teamTreeIcon(node)} hetk-team-tree-icon"></i>
        <span>${escapeHtml(node.name)}</span><b>${node.count}</b>
      </button>`;
    }
    if(id==='__root__' || expanded){
      const childDepth=id==='__root__'?0:depth+1;
      html+=users.map(u=>renderTeamUserRow(u,childDepth)).join('');
      html+=children.map(ch=>renderTeamTreeNode(nodes,ch,childDepth,searching)).join('');
    }
    return html;
  }

  function scheduleTeamUiRefresh(refreshDetail,refreshCommunication){
    teamDetailRefreshPending=teamDetailRefreshPending||!!refreshDetail;
    teamCommunicationRefreshPending=teamCommunicationRefreshPending||!!refreshCommunication;
    if(teamRenderFrame)return;
    const run=()=>{
      teamRenderFrame=0;
      const detail=teamDetailRefreshPending;
      const communication=teamCommunicationRefreshPending;
      teamDetailRefreshPending=false;
      teamCommunicationRefreshPending=false;
      renderTeamList();
      if(detail&&selectedTeamUid)renderTeamDetail(selectedTeamUid);
      if(communication&&communicationTab==='chats')renderCommunicationContent();
    };
    teamRenderFrame=typeof requestAnimationFrame==='function'?requestAnimationFrame(run):setTimeout(run,16);
  }

  function renderTeamList(){
    const box=byId('hetk-team-list');
    if(!box) return;
    const users=getVisibleUsers();
    const count=byId('hetk-team-count');
    const q=String((byId('hetk-team-search') && byId('hetk-team-search').value) || '').trim();
    const permitFilter=String((byId('hetk-safety-filter')&&byId('hetk-safety-filter').value)||'all');
    const groupFilter=String((byId('hetk-safety-group-filter')&&byId('hetk-safety-group-filter').value)||'all');
    const filtering=!!q||permitFilter!=='all'||groupFilter!=='all';
    const autoExpand=!!q||permitFilter==='expired'||permitFilter==='10';
    if(count) count.textContent=users.length + ' ta foydalanuvchi' + (filtering ? ' topildi' : '');
    if(!users.length){
      box.innerHTML='<div class="hetk-team-no-users">Hozircha ko‘rinadigan hodimlar yo‘q.</div>';
      return;
    }
    const nodes=buildTeamTree(users);
    if(!teamTreeAutoInitialized && !q){
      teamTreeExpanded.add('__root__');
      if(users.length<=100 && !Object.values(nodes).some(n=>n.type==='folder' && isBranchFolder(n.id))){
        Object.keys(nodes).forEach(id=>teamTreeExpanded.add(id));
      }else if(currentAccount){
        let id=teamUserPlacementFolder(currentAccount);
        if(id && id!=='__root__') folderChainIds(id).forEach(x=>teamTreeExpanded.add(x));
      }
      teamTreeAutoInitialized=true;
    }
    box.innerHTML=renderTeamTreeNode(nodes,'__root__',0,autoExpand);
    box.querySelectorAll('[data-team-tree-toggle]').forEach(btn=>btn.addEventListener('click',()=>{
      const id=btn.dataset.teamTreeToggle;
      if(teamTreeExpanded.has(id)) teamTreeExpanded.delete(id); else teamTreeExpanded.add(id);
      renderTeamList();
    }));
    box.querySelectorAll('[data-team-uid]').forEach(btn => btn.addEventListener('click', () => {
      selectedTeamUid=btn.dataset.teamUid;
      renderTeamList();
      renderTeamDetail(selectedTeamUid);
    }));
  }

  function closePasswordResetDialog(){const el=byId('hetk-password-reset-dialog');if(el)el.remove();}
  function passwordResetMessage(result){
    return `HETK tizimiga kirish ma’lumotlaringiz tiklandi.

Login: ${result.login}
Vaqtinchalik parol: ${result.temporaryPassword}

Ushbu parol 24 soat amal qiladi va faqat birinchi kirish uchun mo‘ljallangan. Tizimga kirgach yangi doimiy parol yarating.

Agar bu so‘rovni siz bermagan bo‘lsangiz, Bosh administratorga murojaat qiling.`;
  }
  function copyText(value){
    if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(value);
    const area=document.createElement('textarea');area.value=value;area.style.position='fixed';area.style.opacity='0';document.body.appendChild(area);area.select();document.execCommand('copy');area.remove();return Promise.resolve();
  }
  function openShareLink(url){const link=document.createElement('a');link.href=url;link.target='_blank';link.rel='noopener';document.body.appendChild(link);link.click();link.remove();}
  async function createTemporaryPassword(uid,user){
    const button=byId('hetk-password-reset-confirm'),error=byId('hetk-password-reset-error');
    if(button){button.disabled=true;button.innerHTML='<i class="fas fa-circle-notch fa-spin"></i> Yaratilmoqda...';}
    if(error)error.textContent='';
    try{
      const result=await sessionWorkerRequest('/auth/temporary-password',{body:{uid}});
      const message=passwordResetMessage(result),phone=String(result.phone||user.phone||'').replace(/[^+0-9]/g,'');
      const card=byId('hetk-password-reset-card');
      card.innerHTML=`<button type="button" class="hetk-reset-close" data-reset-close>×</button><div class="hetk-reset-success"><i class="fas fa-check"></i></div><h2>Vaqtinchalik parol tayyor</h2><p><b>${escapeHtml(result.fullName||user.fullName||'Hodim')}</b> uchun eski parol bekor qilindi va qurilma seanslari tugatildi.</p><div class="hetk-reset-credentials"><span>Login</span><b>${escapeHtml(result.login)}</b><span>Vaqtinchalik parol</span><strong>${escapeHtml(result.temporaryPassword)}</strong><small><i class="fas fa-clock"></i> ${new Date(result.expiresAt).toLocaleString('uz-UZ')} gacha amal qiladi</small></div><div class="hetk-reset-share"><button type="button" data-reset-copy><i class="fas fa-copy"></i> Nusxalash</button><button type="button" data-reset-sms><i class="fas fa-comment-sms"></i> SMS</button><button type="button" data-reset-telegram><i class="fab fa-telegram"></i> Telegram</button></div><p class="hetk-reset-warning"><i class="fas fa-triangle-exclamation"></i> Bu parol qayta ko‘rsatilmaydi. Yuboring yoki nusxalab oling.</p>`;
      card.querySelector('[data-reset-close]').onclick=closePasswordResetDialog;
      card.querySelector('[data-reset-copy]').onclick=async e=>{await copyText(message);e.currentTarget.innerHTML='<i class="fas fa-check"></i> Nusxalandi';};
      card.querySelector('[data-reset-sms]').onclick=()=>openShareLink(`sms:${encodeURIComponent(phone)}?body=${encodeURIComponent(message)}`);
      card.querySelector('[data-reset-telegram]').onclick=()=>openShareLink(`https://t.me/share/url?url=${encodeURIComponent(location.origin)}&text=${encodeURIComponent(message)}`);
    }catch(e){
      if(error)error.textContent=e.message||'Vaqtinchalik parol yaratilmadi.';
      if(button){button.disabled=false;button.innerHTML='<i class="fas fa-key"></i> Parolni yaratish';}
    }
  }
  function openPasswordResetDialog(uid,user){
    closePasswordResetDialog();
    const wrap=document.createElement('div');wrap.id='hetk-password-reset-dialog';wrap.className='hetk-password-reset-overlay';
    wrap.innerHTML=`<div id="hetk-password-reset-card" class="hetk-password-reset-card"><button type="button" class="hetk-reset-close" data-reset-close>×</button><div class="hetk-reset-key"><i class="fas fa-key"></i></div><h2>Kirishni tiklash</h2><p><b>${escapeHtml(user.fullName||user.login||'Hodim')}</b> uchun yangi vaqtinchalik parol yaratiladi.</p><ul><li>Eski parol darhol bekor qilinadi</li><li>Barcha eski qurilma seanslari tugatiladi</li><li>Yangi parol 24 soat amal qiladi</li><li>Birinchi kirishda doimiy parol talab qilinadi</li></ul><div id="hetk-password-reset-error" class="hetk-password-reset-error"></div><div class="hetk-reset-confirm-actions"><button type="button" class="light" data-reset-close>Bekor qilish</button><button type="button" id="hetk-password-reset-confirm"><i class="fas fa-key"></i> Parolni yaratish</button></div></div>`;
    wrap.addEventListener('click',event=>{if(event.target===wrap||event.target.closest('[data-reset-close]'))closePasswordResetDialog();});
    document.body.appendChild(wrap);
    byId('hetk-password-reset-confirm').onclick=()=>createTemporaryPassword(uid,user);
  }

  function renderTeamDetail(uid){
    const box=byId('hetk-team-detail');
    const raw=teamUsersCache[uid];
    if(!box || !raw) return;
    const u=Object.assign({uid},raw);
    const roots=accountFolderRoots(u);
    const canEdit=canManageTarget(u,'permissions') || canManageTarget(u,'edit');
    const canDeactivate=canManageTarget(u,'deactivate');
    const activeTogglePending=userActiveTogglePending.has(uid);
    const canSafetyEdit=canEditSafetyPermit(u);
    const canDiscipline=canManageDiscipline(u);
    const chips=u.rootAccess ? '<span class="hetk-scope-chip root"><i class="fas fa-globe"></i> Barcha hududlar</span>' : (roots.length ? roots.map(id => `<span class="hetk-scope-chip"><i class="fas fa-folder"></i>${escapeHtml(folderPath(id) || (teamFoldersCache[id] && teamFoldersCache[id].name) || 'Papka')}</span>`).join('') : '<span class="hetk-scope-chip empty">Papka biriktirilmagan</span>');
    box.innerHTML=`
      <div class="hetk-team-detail-head">
        <span class="hetk-team-detail-avatar"><img src="${escapeAttr(accountAvatarUrl(u))}" alt=""></span>
        <div><span class="hetk-team-detail-location"><i class="fas fa-map-marker-alt"></i> ${escapeHtml(employeeOrganizationPath(u))}</span><h3>${escapeHtml(u.fullName || 'Nomsiz hodim')}</h3><p>${escapeHtml(getRoleLabel(u))}</p></div>
        <span class="hetk-detail-status ${u.active===false?'off':'on'}"><i></i>${u.active===false?'Nofaol':'Tizimda faol'}</span>
      </div>
      ${safetyPermitHtml(u,{canEdit:canSafetyEdit})}
      ${disciplineHtml(u,{canManage:canDiscipline})}
      ${delegationCardHtml(u)}
      <div class="hetk-team-detail-section"><h4>Ruxsat etilgan hududlar</h4><div class="hetk-scope-chips">${chips}</div></div>
      <div class="hetk-team-detail-grid">
        <div><span>Telefon</span><b>${escapeHtml(u.phone || '—')}</b></div>
        ${(u.role==='master' || u.role==='electrician' || (optionalZoneRoles.has(u.role) && u.workZoneId)) ? `<div><span>Ustalik joyi</span><b>${escapeHtml(u.workZoneName || u.region || 'Biriktirilmagan')}</b></div>` : `<div><span>Hudud / RES</span><b>${escapeHtml(u.region || '—')}</b></div>`}
        <div><span>Yaratgan</span><b>${escapeHtml(u.createdByName || '—')}</b></div>
        <div><span>Oxirgi kirish</span><b>${u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : '—'}</b></div>
      </div>
      ${canViewTrainingProgress() ? '<div id="hetk-team-training-progress" class="hetk-team-detail-section hetk-training-progress-panel"><h4><i class="fas fa-graduation-cap"></i> O‘quv markazi statistikasi</h4><div class="hetk-training-progress-loading"><i class="fas fa-circle-notch fa-spin"></i> Yuklanmoqda...</div></div>' : ''}
      ${(canEdit || canDeactivate) ? `<div class="hetk-team-detail-actions">
        ${canEdit ? `<button type="button" id="hetk-edit-team-user" class="primary"><i class="fas ${currentAccount.role==='document_technician'?'fa-id-card':'fa-user-shield'}"></i> ${currentAccount.role==='document_technician'?'Hodim ma’lumotlarini tahrirlash':'Lavozim / papka ruxsatlari'}</button>` : ''}
        ${canDeactivate ? `<button type="button" id="hetk-toggle-team-user" class="${u.active===false?'restore':'danger'}"${activeTogglePending?' disabled':''}><i class="fas ${activeTogglePending?'fa-circle-notch fa-spin':u.active===false?'fa-user-check':'fa-user-slash'}"></i> ${activeTogglePending?'Saqlanmoqda...':u.active===false?'Qayta faollashtirish':'Bloklash'}</button>` : ''}
        ${(canDeactivate && u.active===false) ? '<button type="button" id="hetk-delete-team-user" class="permanent"><i class="fas fa-trash-alt"></i> Butunlay o‘chirish</button>' : ''}
        ${currentAccount.role==='super_admin' ? '<button type="button" id="hetk-reset-login-password" class="hetk-reset-login-password"><i class="fas fa-key"></i> Kirishni tiklash</button><button type="button" id="hetk-reset-device-sessions"><i class="fas fa-mobile-alt"></i> Qurilma seanslarini tozalash</button>' : ''}
      </div>` : ((!canSafetyEdit && !canDiscipline) ? '<div class="hetk-team-readonly"><i class="fas fa-lock"></i> Bu foydalanuvchining lavozim/papka ma’lumotlarini boshqarish huquqi yo‘q.</div>' : '')}`;
    const edit=byId('hetk-edit-team-user'); if(edit) edit.addEventListener('click', () => openEditUserEditor(uid));
    const toggle=byId('hetk-toggle-team-user'); if(toggle) toggle.addEventListener('click', () => toggleUserActive(uid));
    const del=byId('hetk-delete-team-user'); if(del) del.addEventListener('click', () => deleteUserPermanently(uid));
    const resetSessions=byId('hetk-reset-device-sessions');if(resetSessions)resetSessions.addEventListener('click',()=>{if(window.HETKDeviceSessions)window.HETKDeviceSessions.adminReset(uid,u.fullName||u.login||'Hodim');});
    const resetLogin=byId('hetk-reset-login-password');if(resetLogin)resetLogin.addEventListener('click',()=>openPasswordResetDialog(uid,u));
    const assign=box.querySelector('[data-delegation-assign]');if(assign)assign.addEventListener('click',()=>openDelegationDialog(assign.dataset.delegationAssign));
    const end=box.querySelector('[data-delegation-end]');if(end)end.addEventListener('click',()=>endDelegation(end.dataset.delegationEnd));
    bindSafetyActions(box);
    if(canViewTrainingProgress()) loadTeamTrainingProgress(uid);
  }

  function canViewTrainingProgress(){
    return !!(currentAccount && ['super_admin','republic_tb_engineer','regional_tb_chief','regional_tb_operations_engineer','regional_tb_engineer','regional_fire_safety_engineer','tb_engineer'].includes(currentAccount.role));
  }

  async function loadTeamTrainingProgress(uid){
    const panel=byId('hetk-team-training-progress');
    if(!panel || !databaseRef || !canViewTrainingProgress()) return;
    try{
      const [booksSnap,progressSnap]=await Promise.all([
        databaseRef.ref('TrainingBooks').once('value'),
        databaseRef.ref('TrainingBookProgress/'+uid).once('value')
      ]);
      if(selectedTeamUid!==uid || !byId('hetk-team-training-progress')) return;
      const books=booksSnap.val() || {};
      const progress=progressSnap.val() || {};
      const rows=Object.keys(books).map(bookId=>{
        const book=books[bookId]||{}, saved=progress[bookId]||{}, chapters=book.chapters||{};
        // Published boblar va xodim ilgari ishlagan (hozir yashirilgan) boblar tarixda qoladi.
        const relevant=Object.entries(chapters).filter(([id,ch])=>ch&&(ch.published===true||
          !!((saved.readChapters||{})[id]||(saved.chapters||{})[id])));
        const opened=relevant.filter(([chapterId])=>!!(saved.readChapters||{})[chapterId]).length;
        const checked=relevant.filter(([chapterId,chapter])=>{
          const legacy=chapter.testQuestions||{}, test=chapter.chapterTest||{};
          const count=Number(test.questionCount)||Object.keys(test.questions||{}).length||Object.keys(legacy).length;
          return count>0||Number(((saved.chapters||{})[chapterId]||{}).questionCount)>0;
        });
        const passed=checked.filter(([chapterId])=>((saved.chapters||{})[chapterId]||{}).passed===true).length;
        const attempts=checked.reduce((sum,[chapterId])=>sum+(Number(((saved.chapters||{})[chapterId]||{}).attempts)||0),0);
        const hasActivity=opened>0||attempts>0||passed>0;
        if(!hasActivity)return null;
        const total=relevant.length;
        return {title:book.titleUz||book.title||'Nomsiz kitob',opened,total,passed,tests:checked.length,attempts,percent:total?Math.round(opened/total*100):0};
      }).filter(Boolean);
      panel.innerHTML=`<h4><i class="fas fa-graduation-cap"></i> O‘quv markazi statistikasi</h4>${rows.length?`<div class="hetk-training-progress-list">${rows.map(row=>`<div class="hetk-training-progress-row"><div><b title="${escapeAttr(row.title)}">${escapeHtml(row.title)}</b><span>Ochilgan boblar: ${row.opened}/${row.total} · ${row.tests?`Bob testlari: ${row.passed}/${row.tests} · ${row.attempts} ta urinish`:'Bob testi belgilanmagan'}</span></div><strong title="Ochilgan boblar ulushi">${row.percent}%</strong><i title="Ochilgan boblar ulushi"><em style="width:${row.percent}%"></em></i></div>`).join('')}</div><p class="hetk-training-progress-footnote">Foiz faqat ochilgan boblarni bildiradi, kitob to‘liq o‘qilganini yoki bilim bahosini emas. Test natijasi alohida ko‘rsatiladi.</p>`:'<div class="hetk-training-progress-empty">Hozircha bob ochilishi yoki bob testi natijasi qayd etilmagan. Yangi hisob kelgusi ochilgan boblardan boshlanadi.</div>'}`;
    }catch(err){
      if(selectedTeamUid!==uid || !byId('hetk-team-training-progress')) return;
      panel.innerHTML='<h4><i class="fas fa-graduation-cap"></i> O‘quv markazi statistikasi</h4><div class="hetk-training-progress-empty">Statistikani yuklab bo‘lmadi.</div>';
    }
  }

  function refreshTeamUI(uid){
    if(!isProfilePaneActive('employees')) return;
    renderTeamList();
    const targetUid=uid || selectedTeamUid;
    if(targetUid && teamUsersCache[targetUid]) renderTeamDetail(targetUid);
  }

  function editorMessage(type,text){
    const el=byId('hetk-user-editor-message');
    if(!el) return;
    el.className='hetk-user-editor-message' + (text ? ' show '+type : '');
    el.textContent=text || '';
  }

  function canChooseService(role,ids){
    return currentAccount?.role==='super_admin' && ids.length===1 && isBranchFolder(ids[0])
      && serviceByRole[role]!=='district' && !['master','electrician','duty_electrician','accountant','document_technician','republic_tb_engineer'].includes(role)
      && !DISPATCHER_GROUP_ROLES.has(role) && !ASKUE_DEPARTMENT_ROLES.has(role);
  }
  function refreshServiceSelect(reset=false){
    const box=byId('hetk-service-wrap'), select=byId('hetk-service-select'), role=byId('hetk-user-role')?.value;
    if(!box || !select) return;
    if(reset || !select.options.length){
      select.innerHTML='<option value="">Lavozim bo‘yicha avtomatik</option>'+Object.entries(parentTitles).map(([group,title])=>
        '<optgroup label="'+escapeAttr(title)+'">'+Object.entries(branchServices).filter(([key])=>serviceGroup(key)===group)
          .map(([key,name])=>'<option value="'+key+'">'+escapeHtml(name)+'</option>').join('')+'</optgroup>').join('');
      const previous=editingTeamUid && teamUsersCache[editingTeamUid];
      select.value=previous?.role===role ? previous.branchService||'' : '';
      select.onchange=()=>refreshServiceSelect();
    }
    select.disabled=!canChooseService(role,getEditorSelectedFolders());
    box.style.display=select.disabled?'none':'';
    const key=branchService({role,branchService:select.value},true);
    const hint=byId('hetk-service-hint');
    hint.textContent=key ? parentTitles[serviceGroup(key)]+' → '+branchServices[key] : 'Xizmatni tanlash xodim vakolatlarini o‘zgartirmaydi.';
    if(!select.value && sharedServices[role]) hint.textContent+=' • Boshqa xizmatda ishlasa, ro‘yxatdan tanlang.';
  }

  function showFullRole(select){
    const hint=byId('hetk-role-full');
    refreshServiceSelect(true);
    select.title=select.selectedOptions[0]?.textContent || '';
    if(hint) hint.textContent=[select.title.length>30 ? select.title : '', PERMIT_EXEMPT_ROLES.has(select.value)?'Malaka guvohnomasi talab qilinmaydi':'Malaka guvohnomasi talab qilinadi'].filter(Boolean).join(' · ');
  }

  function roleSearchText(value){
    return String(value||'').toLowerCase().replace(/[‘’ʻʼ'`]/g,'').replace(/[-/]/g,' ');
  }
  function matchingRoles(roles,query){
    const parts=roleSearchText(query).trim().split(/\s+/);
    return roles.filter(role=>{
      const services=sharedServices[role] || [serviceByRole[role] || branchDefaults[role]];
      const titles=services.map(key=>serviceNames[key]||'').join(' ');
      const text=roleSearchText([roleDef(role).label,titles,roleSearchAliases({role})].join(' '));
      return parts.every(word=>text.includes(word));
    });
  }
  function setupRoleSearch(select,roles){
    const input=byId('hetk-role-search'), list=byId('hetk-role-results');
    if(!input||!list)return;
    function clear(){input.value='';list.hidden=true;list.innerHTML='';}
    clear();
    input.hidden=select.disabled;
    select.onchange=clear;
    input.oninput=()=>{
      if(!input.value.trim()){clear();return;}
      const matches=matchingRoles(roles,input.value);
      list.hidden=false;
      list.innerHTML=matches.map(role=>`<button type="button" data-job="${escapeAttr(role)}">${escapeHtml(roleDef(role).label)}</button>`).join('')||'<small>Lavozim topilmadi</small>';
      list.scrollTop=0;
    };
    input.onkeydown=e=>{
      if(e.key==='Enter'){e.preventDefault();list.querySelector('button')?.focus();}
    };
    list.onclick=e=>{
      const button=e.target.closest('[data-job]');
      if(!button||select.disabled||!roles.includes(button.dataset.job))return;
      select.value=button.dataset.job;
      select.dispatchEvent(new Event('change',{bubbles:true}));
      select.focus();
    };
  }

  function fillRoleOptions(selectedRole, allowRoleEdit){
    const select=byId('hetk-user-role');
    if(!select) return;
    let roles=getCreatableRoles();
    if(selectedRole && !roles.includes(selectedRole)) roles=[selectedRole].concat(roles);
    const option=r=>`<option value="${escapeAttr(r)}" ${r===selectedRole?'selected':''}>${escapeHtml(roleDef(r).label)}</option>`;
    const sections=new Map();
    for(const r of roles){
      const key=staffTitles[r]?.[0] || '';
      if(!sections.has(key)) sections.set(key,[]);
      sections.get(key).push(option(r));
    }
    select.innerHTML=Array.from(sections,([key,items])=>key?`<optgroup label="${escapeAttr(serviceNames[key])}">${items.join('')}</optgroup>`:items.join('')).join('');
    select.disabled=!allowRoleEdit;
    setupRoleSearch(select,roles);
    showFullRole(select);
  }

  function getSelectedWorkZoneId(){
    const el=byId('hetk-user-workzone-select');
    return el ? el.value : '';
  }

  function getWorkZoneById(id){
    const z=teamWorkZonesCache[id];
    return z ? Object.assign({id},z) : null;
  }

  function canCreateNewWorkZoneForRole(role){
    return role==='master' && !!currentAccount && (currentAccount.role==='super_admin' || TERRITORIAL_MANAGER_ROLES.has(currentAccount.role));
  }

  function getAvailableWorkZones(){
    return Object.keys(teamWorkZonesCache).map(id => Object.assign({id},teamWorkZonesCache[id] || {}))
      .filter(z => z.active!==false && canCurrentUserUseWorkZone(z))
      .sort((a,b) => String(a.name||'').localeCompare(String(b.name||'')));
  }

  function isCountryFolderName(value){
    const name=String(value||'').toLowerCase().replace(/[‘’ʼʻ`]/g,"'");
    return name.includes("o'zbekiston") || name.includes('uzbekistan');
  }

  function workZoneTreeChains(zone){
    const seen=new Set(),chains=[];
    workZoneRoots(zone).forEach(folderId=>{
      let chain=folderChainIds(folderId).filter(id=>teamFoldersCache[id]&&!isCountryFolderName(teamFoldersCache[id].name));
      // U/J tanlashda asosiy korxona va tuman pog‘onasi yetarli;
      // fider/pastki papkalar alohida U/J nomlarini chalkashtirmasligi uchun ko‘rsatilmaydi.
      if(chain.length>2)chain=chain.slice(0,2);
      if(!chain.length)return;
      const key=chain.join('/');if(seen.has(key))return;seen.add(key);chains.push(chain);
    });
    return chains;
  }

  function workZoneTreePath(zone){
    if(!zone)return '';
    const chain=workZoneTreeChains(zone)[0]||[];
    const names=chain.map(id=>(teamFoldersCache[id]&&teamFoldersCache[id].name)||'Papka');
    names.push(zone.name||'Nomsiz U/J');
    return names.join(' › ');
  }

  function buildWorkZoneTree(zones){
    const root={id:'__root__',name:'',children:[],childMap:{},zones:[]};
    zones.forEach(zone=>{
      const chains=workZoneTreeChains(zone);
      if(!chains.length){root.zones.push(zone);return;}
      chains.forEach(chain=>{
        let node=root;
        chain.forEach(id=>{
          if(!node.childMap[id]){
            const child={id,name:(teamFoldersCache[id]&&teamFoldersCache[id].name)||'Papka',children:[],childMap:{},zones:[]};
            node.childMap[id]=child;node.children.push(child);
          }
          node=node.childMap[id];
        });
        if(!node.zones.some(item=>item.id===zone.id))node.zones.push(zone);
      });
    });
    const sortNode=node=>{
      node.children.sort((a,b)=>a.name.localeCompare(b.name,'uz'));
      node.zones.sort((a,b)=>String(a.name||'').localeCompare(String(b.name||''),'uz'));
      node.children.forEach(sortNode);
    };
    sortNode(root);return root;
  }

  function renderWorkZoneTree(zonesArg){
    const treeBox=byId('hetk-user-workzone-tree');
    const select=byId('hetk-user-workzone-select');
    if(!treeBox||!select)return;
    const zones=Array.isArray(zonesArg)?zonesArg:getAvailableWorkZones();
    const root=buildWorkZoneTree(zones),selectedId=select.value;
    const query=String((byId('hetk-user-workzone-tree-search')&&byId('hetk-user-workzone-tree-search').value)||'').trim().toLowerCase();
    if(!workZoneTreeInitialized){root.children.forEach(node=>workZoneTreeExpanded.add(node.id));workZoneTreeInitialized=true;}
    if(selectedId&&selectedId!=='__new__'){
      const selected=zones.find(zone=>zone.id===selectedId);
      workZoneTreeChains(selected).forEach(chain=>chain.forEach(id=>workZoneTreeExpanded.add(id)));
    }
    const allCount=node=>{
      const ids=new Set(node.zones.map(zone=>zone.id));
      node.children.forEach(child=>allCount(child).forEach(id=>ids.add(id)));
      return ids;
    };
    const renderNode=(node,depth,parentMatched)=>{
      const folderMatched=!!query&&node.name.toLowerCase().includes(query);
      const pass=parentMatched||folderMatched;
      const zoneRows=node.zones.filter(zone=>!query||pass||[zone.name,workZoneTreePath(zone)].join(' ').toLowerCase().includes(query));
      const childRows=node.children.map(child=>renderNode(child,depth+1,pass)).filter(Boolean);
      if(query&&!zoneRows.length&&!childRows.length)return '';
      const expanded=!!query||workZoneTreeExpanded.has(node.id);
      const count=allCount(node).size;
      return `<div class="hetk-workzone-tree-branch">
        <button type="button" class="hetk-workzone-tree-folder" data-wz-folder="${escapeAttr(node.id)}" style="--wz-depth:${depth}">
          <i class="fas ${expanded?'fa-chevron-down':'fa-chevron-right'}"></i><i class="fas fa-folder"></i><span>${escapeHtml(node.name)}</span><b>${count}</b>
        </button>
        <div class="hetk-workzone-tree-children" ${expanded?'':'hidden'}>
          ${zoneRows.map(zone=>`<button type="button" class="hetk-workzone-tree-zone ${selectedId===zone.id?'selected':''}" data-wz-zone="${escapeAttr(zone.id)}" style="--wz-depth:${depth+1}"><i class="fas ${selectedId===zone.id?'fa-check-circle':'fa-map-marker-alt'}"></i><span>${escapeHtml(zone.name||'Nomsiz U/J')}</span></button>`).join('')}
          ${childRows.join('')}
        </div>
      </div>`;
    };
    const branches=root.children.map(node=>renderNode(node,0,false)).filter(Boolean);
    const unassigned=root.zones.filter(zone=>!query||String(zone.name||'').toLowerCase().includes(query));
    let html=branches.join('');
    if(unassigned.length)html+=`<div class="hetk-workzone-tree-unassigned"><small>Papkasi belgilanmagan U/J</small>${unassigned.map(zone=>`<button type="button" class="hetk-workzone-tree-zone ${selectedId===zone.id?'selected':''}" data-wz-zone="${escapeAttr(zone.id)}" style="--wz-depth:0"><i class="fas ${selectedId===zone.id?'fa-check-circle':'fa-map-marker-alt'}"></i><span>${escapeHtml(zone.name||'Nomsiz U/J')}</span></button>`).join('')}</div>`;
    const role=byId('hetk-user-role')&&byId('hetk-user-role').value;
    if(optionalZoneRoles.has(role))html=`<button type="button" class="hetk-workzone-tree-new ${selectedId===''?'selected':''}" data-wz-zone=""><i class="fas fa-building"></i><span>U/J biriktirilmaydi — RES papkasi tanlanadi</span></button>`+html;
    if(canCreateNewWorkZoneForRole(role))html+=`<button type="button" class="hetk-workzone-tree-new ${selectedId==='__new__'?'selected':''}" data-wz-zone="__new__"><i class="fas fa-plus-circle"></i><span>Yangi U/J yaratish</span></button>`;
    treeBox.innerHTML=html||'<div class="hetk-folder-picker-empty">U/J topilmadi.</div>';
    treeBox.querySelectorAll('[data-wz-folder]').forEach(button=>button.addEventListener('click',()=>{
      const id=button.dataset.wzFolder;if(workZoneTreeExpanded.has(id))workZoneTreeExpanded.delete(id);else workZoneTreeExpanded.add(id);renderWorkZoneTree(zones);
    }));
    treeBox.querySelectorAll('[data-wz-zone]').forEach(button=>button.addEventListener('click',()=>{
      select.value=button.dataset.wzZone;updateWorkZoneTreeButton(zones);renderWorkZoneTree(zones);
      const panel=byId('hetk-user-workzone-tree-panel');if(panel)panel.hidden=true;
      const trigger=byId('hetk-user-workzone-tree-button');if(trigger)trigger.classList.remove('open');
      handleWorkZoneSelectionChange();
    }));
  }

  function updateWorkZoneTreeButton(zonesArg){
    const select=byId('hetk-user-workzone-select'),button=byId('hetk-user-workzone-tree-button'),label=byId('hetk-user-workzone-tree-label');
    if(!select||!button||!label)return;
    const zones=Array.isArray(zonesArg)?zonesArg:getAvailableWorkZones();
    const zone=zones.find(item=>item.id===select.value);
    const role=byId('hetk-user-role')&&byId('hetk-user-role').value;
    label.textContent=select.value==='__new__'?'Yangi U/J yaratish':(zone?workZoneTreePath(zone):(optionalZoneRoles.has(role)?'U/J yo‘q — RES papkasini tanlang':'U/J ni tanlang'));
    button.classList.toggle('selected',!!select.value);
  }

  function refreshWorkZoneEditor(preferredId){
    const section=byId('hetk-user-workzone-section');
    const roleEl=byId('hetk-user-role');
    const select=byId('hetk-user-workzone-select');
    const newWrap=byId('hetk-user-workzone-new-wrap');
    const help=byId('hetk-user-workzone-help');
    const currentBox=byId('hetk-user-workzone-current');
    if(!section || !roleEl || !select) return;
    const role=roleEl.value;
    const supportsZone=role==='master' || role==='electrician' || optionalZoneRoles.has(role);
    const dutyHint=byId('hetk-duty-folder-hint');
    if(dutyHint)dutyHint.hidden=role!=='duty_electrician';
    section.hidden=!supportsZone;
    if(!supportsZone){
      editorFolderLimitRoots=null;editorFolderLocked=false;
      if(newWrap) newWrap.hidden=true;
      const treePanel=byId('hetk-user-workzone-tree-panel');if(treePanel)treePanel.hidden=true;
      renderUserFolderPicker(getEditorSelectedFolders());
      return;
    }
    const editing=editingTeamUid ? Object.assign({uid:editingTeamUid},teamUsersCache[editingTeamUid] || {}) : null;
    const editingCanCore = !editing || canManageTarget(editing,'edit');
    const fixedByMaster=currentAccount && currentAccount.role==='master' && (role==='electrician');
    const available=getAvailableWorkZones();
    const fieldLabel=byId('hetk-user-workzone-field-label');
    if(fieldLabel)fieldLabel.textContent=optionalZoneRoles.has(role)?'U/J ni tanlang (ixtiyoriy)':'U/J ni tanlang *';
    let selected=preferredId || (editing && editing.workZoneId) || (fixedByMaster ? currentAccount.workZoneId : '') || select.value || '';
    const opts=['<option value="">U/J ni tanlang</option>'];
    available.forEach(z => opts.push(`<option value="${escapeAttr(z.id)}">${escapeHtml(z.name || 'Nomsiz U/J')}</option>`));
    if(canCreateNewWorkZoneForRole(role)) opts.push('<option value="__new__">+ Yangi U/J yaratish</option>');
    select.innerHTML=opts.join('');
    if(selected && (selected==='__new__' || available.some(z=>z.id===selected))) select.value=selected;
    else if(fixedByMaster && currentAccount.workZoneId) select.value=currentAccount.workZoneId;
    select.disabled=fixedByMaster || !editingCanCore;
    const treeButton=byId('hetk-user-workzone-tree-button');
    if(treeButton)treeButton.disabled=select.disabled;
    updateWorkZoneTreeButton(available);
    renderWorkZoneTree(available);
    if(help){
      if(role==='master') help.textContent='U/J doimiy hudud nomi. Master almashsa TP larni emas, faqat shu U/J ning masterini almashtirasiz.';
      else if(role==='electrician') help.textContent='Elektromontyor o‘z U/J siga bog‘lanadi. Element kiritganda U/J ni o‘zgartira olmaydi.';
      else help.textContent='U/J ixtiyoriy. Biriktirsangiz, xodim shu U/J ichida ko‘rinadi.';
    }
    handleWorkZoneSelectionChange(true);
    if(currentBox && fixedByMaster && !currentAccount.workZoneId) currentBox.innerHTML='<span class="warn">Sizga hali U/J biriktirilmagan. Bosh admin avval Master profilingizga U/J biriktirsin.</span>';
  }

  function handleWorkZoneSelectionChange(skipNameReset){
    const roleEl=byId('hetk-user-role');
    const select=byId('hetk-user-workzone-select');
    const newWrap=byId('hetk-user-workzone-new-wrap');
    const newName=byId('hetk-user-workzone-new-name');
    const currentBox=byId('hetk-user-workzone-current');
    if(!roleEl || !select) return;
    const role=roleEl.value;
    const id=select.value;
    if(newWrap) newWrap.hidden=id!=='__new__';
    if(id!=='__new__' && newName && !skipNameReset) newName.value='';
    const zone=id && id!=='__new__' ? getWorkZoneById(id) : null;
    if(zone){
      const roots=workZoneRoots(zone);
      editorFolderLimitRoots=roots.length ? roots : null;
      editorFolderLocked=role==='master' && roots.length>0;
      if(currentBox){
        const master=zone.currentMasterUid && teamUsersCache[zone.currentMasterUid];
        currentBox.innerHTML=`<span><i class="fas fa-map-marker-alt"></i> ${escapeHtml(workZoneTreePath(zone)||zone.name||'U/J')}</span>${master ? `<small>Hozirgi master: <b>${escapeHtml(master.fullName || 'Nomsiz')}</b></small>` : '<small>Hozirgi master biriktirilmagan</small>'}`;
      }
      const selected=(role==='master' && roots.length) ? roots : getEditorSelectedFolders().filter(x => workZoneAccessibleIds(zone).includes(x));
      renderUserFolderPicker(selected.length ? selected : roots);
    }else{
      editorFolderLimitRoots=null;
      editorFolderLocked=false;
      if(currentBox) currentBox.innerHTML=id==='__new__' ? '<small>Yangi U/J tanlangan papka/hududlar asosida yaratiladi.</small>' : '';
      renderUserFolderPicker(getEditorSelectedFolders());
    }
  }

  function getAssignableRootIds(){
    if(!currentAccount) return [];
    if(editorFolderLimitRoots && editorFolderLimitRoots.length){
      return normalizeSelectedFolderRoots(editorFolderLimitRoots,teamFoldersCache);
    }
    if(currentAccount.rootAccess || currentAccount.role==='super_admin'){
      return Object.keys(teamFoldersCache).filter(id => teamFoldersCache[id] && teamFoldersCache[id].parentId === 'root');
    }
    return normalizeSelectedFolderRoots(accountFolderRoots(currentAccount), teamFoldersCache);
  }

  function renderUserFolderPicker(selectedIds){
    const box=byId('hetk-user-folder-tree');
    if(!box) return;
    if(Array.isArray(selectedIds)){
      editorSelectedFolderIds=new Set(normalizeSelectedFolderRoots(selectedIds,teamFoldersCache));
      editorSelectedFolderIds.forEach(id=>folderChainIds(id).forEach(parent=>folderPickerExpanded.add(parent)));
    }
    let accessible=new Set(getAccessibleFolderIds(currentAccount,teamFoldersCache));
    if(editorFolderLimitRoots && editorFolderLimitRoots.length){
      const limited=new Set();
      editorFolderLimitRoots.forEach(id=>{ if(teamFoldersCache[id]){ limited.add(id); getChildrenFolderIds(id,teamFoldersCache).forEach(c=>limited.add(c)); } });
      accessible=new Set(Array.from(accessible).filter(id=>limited.has(id)));
    }
    const roots=getAssignableRootIds();
    if(!roots.length){
      box.innerHTML='<div class="hetk-folder-picker-empty">Sizga biriktirilgan papka topilmadi.</div>';
      updateSelectedFolderCount();
      return;
    }
    const childrenByParent={};
    Object.keys(teamFoldersCache).forEach(id=>{
      const f=teamFoldersCache[id];
      if(!f || !accessible.has(id)) return;
      const parent=f.parentId || 'root';
      (childrenByParent[parent]||(childrenByParent[parent]=[])).push(id);
    });
    Object.keys(childrenByParent).forEach(parent=>childrenByParent[parent].sort((a,b)=>String((teamFoldersCache[a]||{}).name||'').localeCompare(String((teamFoldersCache[b]||{}).name||''))));
    const query=String((byId('hetk-user-folder-search')&&byId('hetk-user-folder-search').value)||'').trim().toLowerCase();
    const matching=new Set();
    if(query){
      Object.keys(teamFoldersCache).forEach(id=>{
        const f=teamFoldersCache[id];
        if(!f || !accessible.has(id) || !String(f.name||'').toLowerCase().includes(query)) return;
        matching.add(id);
        folderChainIds(id).forEach(parent=>matching.add(parent));
      });
    }
    function nodeHtml(id,level){
      if(!teamFoldersCache[id] || !accessible.has(id)) return '';
      if(query && !matching.has(id)) return '';
      const f=teamFoldersCache[id];
      const children=(childrenByParent[id]||[]).filter(cid=>!query || matching.has(cid));
      const expanded=query || folderPickerExpanded.has(id);
      return `<div class="hetk-folder-pick-node">
        <label class="hetk-folder-pick-row" style="--folder-level:${level};padding-left:${8+level*22}px">
          ${children.length ? `<button type="button" data-folder-pick-toggle="${escapeAttr(id)}" aria-expanded="${expanded?'true':'false'}" style="width:24px;height:24px;border:0;background:transparent;color:#54708a;font-weight:900;font-size:18px;cursor:pointer">${expanded?'−':'+'}</button>` : '<span style="display:inline-block;width:24px"></span>'}
          <input class="hetk-folder-pick-check" type="checkbox" value="${escapeAttr(id)}" ${editorSelectedFolderIds.has(id)?'checked':''} ${editorFolderLocked?'disabled':''}>
          <i class="fas fa-folder" style="color:${escapeAttr(f.color || '#1687ff')}"></i>
          <span>${escapeHtml(f.name || 'Papka')}</span>
          ${children.length ? '<small>'+children.length+' ta ichki</small>' : ''}
        </label>
        ${children.length && expanded ? `<div class="hetk-folder-pick-children">${children.map(cid => nodeHtml(cid,level+1)).join('')}</div>` : ''}
      </div>`;
    }
    box.innerHTML=roots.map(id => nodeHtml(id,0)).join('');
    box.querySelectorAll('[data-folder-pick-toggle]').forEach(btn=>btn.addEventListener('click',event=>{
      event.preventDefault();event.stopPropagation();
      const id=btn.dataset.folderPickToggle;
      if(folderPickerExpanded.has(id)) folderPickerExpanded.delete(id); else folderPickerExpanded.add(id);
      renderUserFolderPicker();
    }));
    box.querySelectorAll('.hetk-folder-pick-check').forEach(cb => cb.addEventListener('change', () => {
      if(cb.checked){
        const id=cb.value;
        let ancestor=teamFoldersCache[id] && teamFoldersCache[id].parentId,blocked=false,guard=0;
        while(ancestor && ancestor!=='root' && teamFoldersCache[ancestor] && guard<100){
          if(editorSelectedFolderIds.has(ancestor)){blocked=true;break;}
          ancestor=teamFoldersCache[ancestor].parentId;guard++;
        }
        if(!blocked){
          editorSelectedFolderIds.add(id);
          Array.from(editorSelectedFolderIds).forEach(other=>{
            if(other!==id && getChildrenFolderIds(id,teamFoldersCache).includes(other)) editorSelectedFolderIds.delete(other);
          });
        }
      }else editorSelectedFolderIds.delete(cb.value);
      renderUserFolderPicker();
    }));
    updateSelectedFolderCount();
  }

  function getEditorSelectedFolders(){
    return Array.from(editorSelectedFolderIds);
  }

  function updateSelectedFolderCount(){
    refreshServiceSelect();
    const el=byId('hetk-selected-folder-count');
    if(!el) return;
    const ids=getEditorSelectedFolders();
    el.textContent=ids.length + ' ta tanlangan';
  }

  function canManageWorkZones(){
    return !!(currentAccount && (currentAccount.role==='super_admin' || TERRITORIAL_MANAGER_ROLES.has(currentAccount.role)));
  }

  function manageableWorkZones(){
    return Object.keys(teamWorkZonesCache).map(id=>Object.assign({id},teamWorkZonesCache[id]||{}))
      .filter(zone=>zone.active!==false && canCurrentUserUseWorkZone(zone))
      .sort((a,b)=>String(a.name||'').localeCompare(String(b.name||'')));
  }

  function workZoneManagerCandidates(zone){
    const currentMasterUid=zone && zone.currentMasterUid;
    const myLevel=Number(currentAccount.level||roleDef(currentAccount.role).level||0);
    return Object.keys(teamUsersCache).map(uid=>Object.assign({uid},teamUsersCache[uid]||{}))
      .filter(user=>user.active!==false || user.uid===currentMasterUid)
      .filter(user=>user.role!=='super_admin')
      .filter(user=>user.uid===currentMasterUid || (user.uid!==currentAccount.uid && Number(user.level||roleDef(user.role).level||0)<myLevel))
      .filter(user=>currentAccount.rootAccess || currentAccount.role==='super_admin' || isTargetWithinScope(user) || user.uid===currentMasterUid)
      .sort((a,b)=>String(a.fullName||a.login||'').localeCompare(String(b.fullName||b.login||'')));
  }

  function workZoneManagerMessage(type,text){
    const el=byId('hetk-workzone-editor-message');
    if(!el) return;
    el.className='hetk-user-editor-message'+(text?' show '+type:'');
    el.textContent=text||'';
  }

  function renderWorkZoneManagerTree(zonesArg){
    const treeBox=byId('hetk-workzone-manage-tree'),select=byId('hetk-workzone-manage-select'),label=byId('hetk-workzone-manage-tree-label');
    if(!treeBox||!select)return;
    const zones=Array.isArray(zonesArg)?zonesArg:manageableWorkZones(),root=buildWorkZoneTree(zones),selectedId=select.value;
    const query=String((byId('hetk-workzone-manage-tree-search')&&byId('hetk-workzone-manage-tree-search').value)||'').trim().toLowerCase();
    if(selectedId){const selected=zones.find(zone=>zone.id===selectedId);workZoneTreeChains(selected).forEach(chain=>chain.forEach(id=>workZoneTreeExpanded.add(id)));}
    const countNode=node=>{const ids=new Set(node.zones.map(zone=>zone.id));node.children.forEach(child=>countNode(child).forEach(id=>ids.add(id)));return ids;};
    const nodeHtml=(node,depth,parentMatched)=>{const matched=parentMatched||(!query?false:node.name.toLowerCase().includes(query)),zoneRows=node.zones.filter(zone=>!query||matched||[zone.name,workZoneTreePath(zone),workZoneTypeLabel(zone)].join(' ').toLowerCase().includes(query)),children=node.children.map(child=>nodeHtml(child,depth+1,matched)).filter(Boolean);if(query&&!zoneRows.length&&!children.length)return '';const expanded=!!query||workZoneTreeExpanded.has(node.id);return `<div class="hetk-workzone-tree-branch"><button type="button" class="hetk-workzone-tree-folder" data-wzm-folder="${escapeAttr(node.id)}" style="--wz-depth:${depth}"><i class="fas ${expanded?'fa-chevron-down':'fa-chevron-right'}"></i><i class="fas fa-folder"></i><span>${escapeHtml(node.name)}</span><b>${countNode(node).size}</b></button><div class="hetk-workzone-tree-children" ${expanded?'':'hidden'}>${zoneRows.map(zone=>`<button type="button" class="hetk-workzone-tree-zone ${selectedId===zone.id?'selected':''}" data-wzm-zone="${escapeAttr(zone.id)}" style="--wz-depth:${depth+1}"><i class="fas ${selectedId===zone.id?'fa-check-circle':'fa-map-marker-alt'}"></i><span>${escapeHtml(zone.name||'Nomsiz U/J')} <small>— ${escapeHtml(workZoneTypeLabel(zone))}</small></span></button>`).join('')}${children.join('')}</div></div>`;};
    const branches=root.children.map(node=>nodeHtml(node,0,false)).filter(Boolean),unassigned=root.zones.filter(zone=>!query||String(zone.name||'').toLowerCase().includes(query));
    treeBox.innerHTML=`<button type="button" class="hetk-workzone-tree-new ${selectedId==='__new__'?'selected':''}" data-wzm-zone="__new__"><i class="fas fa-plus-circle"></i><span>Yangi U/J yaratish</span></button>`+branches.join('')+unassigned.map(zone=>`<button type="button" class="hetk-workzone-tree-zone ${selectedId===zone.id?'selected':''}" data-wzm-zone="${escapeAttr(zone.id)}"><i class="fas fa-map-marker-alt"></i><span>${escapeHtml(zone.name||'Nomsiz U/J')}</span></button>`).join('');
    if(label){const chosen=zones.find(zone=>zone.id===selectedId);label.textContent=selectedId==='__new__'?'Yangi U/J yaratish':(chosen?workZoneTreePath(chosen):'U/J ni tanlang');}
    treeBox.querySelectorAll('[data-wzm-folder]').forEach(button=>button.addEventListener('click',()=>{const id=button.dataset.wzmFolder;workZoneTreeExpanded.has(id)?workZoneTreeExpanded.delete(id):workZoneTreeExpanded.add(id);renderWorkZoneManagerTree(zones);}));
    treeBox.querySelectorAll('[data-wzm-zone]').forEach(button=>button.addEventListener('click',()=>{select.value=button.dataset.wzmZone;loadWorkZoneManager(select.value);const panel=byId('hetk-workzone-manage-tree-panel');if(panel)panel.hidden=true;renderWorkZoneManagerTree(zones);}));
  }

  function renderWorkZoneMasterTree(){
    const box=byId('hetk-workzone-master-tree'),select=byId('hetk-workzone-manage-master'),label=byId('hetk-workzone-master-tree-label');
    if(!box||!select)return;
    const zone=editingWorkZoneId&&editingWorkZoneId!=='__new__'?getWorkZoneById(editingWorkZoneId):null;
    const all=workZoneManagerCandidates(zone);
    const query=String((byId('hetk-workzone-master-tree-search')&&byId('hetk-workzone-master-tree-search').value)||'').trim().toLowerCase();
    const candidates=query?all.filter(user=>[user.fullName,user.login,getRoleLabel(user),roleSearchAliases(user),employeeOrganizationPath(user),user.workZoneName].join(' ').toLowerCase().includes(query)):all;
    const nodes=buildTeamTree(candidates);
    function nodeHtml(id,depth){
      const node=nodes[id];if(!node||!node.count)return '';
      const children=Array.from(node.children).filter(cid=>nodes[cid]&&nodes[cid].count).sort((a,b)=>String(nodes[a].name||'').localeCompare(String(nodes[b].name||'')));
      const users=node.users.slice().sort((a,b)=>String(a.fullName||a.login||'').localeCompare(String(b.fullName||b.login||'')));
      const expanded=!!query||workZoneMasterTreeExpanded.has(id)||id==='__root__';
      let html=id==='__root__'?'':`<button type="button" class="hetk-workzone-master-folder" data-wzm-master-folder="${escapeAttr(id)}" style="--wzm-depth:${depth}"><i class="fas ${expanded?'fa-chevron-down':'fa-chevron-right'}"></i><i class="fas ${teamTreeIcon(node)}"></i><span>${escapeHtml(node.name)}</span><b>${node.count}</b></button>`;
      if(id==='__root__'||expanded){
        const next=id==='__root__'?0:depth+1;
        html+=`<div class="hetk-workzone-master-children">${children.map(cid=>nodeHtml(cid,next)).join('')}${users.map(user=>`<button type="button" class="hetk-workzone-master-user ${select.value===user.uid?'selected':''}" data-wzm-master="${escapeAttr(user.uid)}" style="--wzm-depth:${next}"><span class="hetk-workzone-master-check"><i class="fas ${select.value===user.uid?'fa-check':'fa-user'}"></i></span><span><b>${escapeHtml(user.fullName||user.login||'Nomsiz hodim')}</b><small>${escapeHtml(getRoleLabel(user))} · ${escapeHtml(employeeOrganizationPath(user))}</small></span></button>`).join('')}</div>`;
      }
      return html;
    }
    box.innerHTML=nodeHtml('__root__',0)||'<div class="hetk-folder-picker-empty">Mos hodim topilmadi.</div>';
    const selected=teamUsersCache[select.value];
    if(label)label.textContent=selected?`${selected.fullName||selected.login||'Nomsiz'} — ${getRoleLabel(selected)}`:'Buyruq orqali tayinlanadi';
    box.querySelectorAll('[data-wzm-master-folder]').forEach(btn=>btn.addEventListener('click',()=>{const id=btn.dataset.wzmMasterFolder;workZoneMasterTreeExpanded.has(id)?workZoneMasterTreeExpanded.delete(id):workZoneMasterTreeExpanded.add(id);renderWorkZoneMasterTree();}));
    box.querySelectorAll('[data-wzm-master]').forEach(btn=>btn.addEventListener('click',()=>{select.value=btn.dataset.wzmMaster;const panel=byId('hetk-workzone-master-tree-panel');if(panel)panel.hidden=true;const trigger=byId('hetk-workzone-master-tree-button');if(trigger)trigger.classList.remove('open');renderWorkZoneMasterTree();}));
  }

  function openWorkZoneManager(){
    if(!canManageWorkZones()) return;
    const editor=byId('hetk-workzone-editor');
    const select=byId('hetk-workzone-manage-select');
    if(!editor || !select) return;
    const zones=manageableWorkZones();
    select.innerHTML='<option value="__new__">Yangi U/J yaratish</option>'+zones.map(zone=>`<option value="${escapeAttr(zone.id)}">${escapeHtml(zone.name||'Nomsiz U/J')} — ${escapeHtml(workZoneTypeLabel(zone))}</option>`).join('');
    editor.hidden=false;
    document.body.classList.add('hetk-user-editor-open');
    workZoneManagerMessage('','');
    loadWorkZoneManager(zones.length?zones[0].id:'__new__');
    select.value=zones.length?zones[0].id:'__new__';
    renderWorkZoneManagerTree(zones);
  }

  function closeWorkZoneManager(){
    const editor=byId('hetk-workzone-editor');
    if(editor) editor.hidden=true;
    editingWorkZoneId=null;
    workZoneSelectedFolderIds=new Set();
    workZonePickerExpanded=new Set();
    workZoneMasterTreeExpanded=new Set(['__root__']);
    workZoneManagerMessage('','');
    if(!byId('hetk-user-editor') || byId('hetk-user-editor').hidden) document.body.classList.remove('hetk-user-editor-open');
  }

  function loadWorkZoneManager(zoneId){
    const zone=getWorkZoneById(zoneId);
    editingWorkZoneId=zoneId==='__new__'?'__new__':(zone ? zone.id : null);
    const name=byId('hetk-workzone-manage-name');
    const type=byId('hetk-workzone-manage-type');
    const master=byId('hetk-workzone-manage-master');
    if(name) name.value=zone ? (zone.name||'') : '';
    if(type) type.value=workZoneType(zone);
    if(master){
      const candidates=workZoneManagerCandidates(zone);
      master.innerHTML='<option value="">Master tanlanmagan</option>'+candidates.map(user=>`<option value="${escapeAttr(user.uid)}">${escapeHtml(user.fullName||user.login||'Nomsiz')} — ${escapeHtml(getRoleLabel(user))}</option>`).join('');
      if(zone && zone.currentMasterUid) master.value=zone.currentMasterUid;
    }
    workZoneMasterTreeExpanded=new Set(['__root__']);
    const masterSearch=byId('hetk-workzone-master-tree-search');if(masterSearch)masterSearch.value='';
    renderWorkZoneMasterTree();
    workZoneSelectedFolderIds=new Set(normalizeSelectedFolderRoots(zone ? workZoneRoots(zone) : [],teamFoldersCache));
    workZonePickerExpanded=new Set();
    workZoneSelectedFolderIds.forEach(id=>folderChainIds(id).forEach(parent=>workZonePickerExpanded.add(parent)));
    const search=byId('hetk-workzone-folder-search'); if(search) search.value='';
    renderWorkZoneFolderPicker();
  }

  function renderWorkZoneFolderPicker(){
    const box=byId('hetk-workzone-folder-tree');
    if(!box || !currentAccount) return;
    const accessible=new Set(getAccessibleFolderIds(currentAccount,teamFoldersCache));
    const roots=(currentAccount.rootAccess || currentAccount.role==='super_admin') ? Object.keys(teamFoldersCache).filter(id=>teamFoldersCache[id] && teamFoldersCache[id].parentId==='root') : normalizeSelectedFolderRoots(accountFolderRoots(currentAccount),teamFoldersCache);
    const childrenByParent={};
    Object.keys(teamFoldersCache).forEach(id=>{
      const folder=teamFoldersCache[id]; if(!folder || !accessible.has(id)) return;
      const parent=folder.parentId||'root'; (childrenByParent[parent]||(childrenByParent[parent]=[])).push(id);
    });
    Object.keys(childrenByParent).forEach(parent=>childrenByParent[parent].sort((a,b)=>String((teamFoldersCache[a]||{}).name||'').localeCompare(String((teamFoldersCache[b]||{}).name||''))));
    const query=String((byId('hetk-workzone-folder-search')&&byId('hetk-workzone-folder-search').value)||'').trim().toLowerCase();
    const matching=new Set();
    if(query){
      Object.keys(teamFoldersCache).forEach(id=>{
        const folder=teamFoldersCache[id];
        if(!folder || !accessible.has(id) || !String(folder.name||'').toLowerCase().includes(query)) return;
        matching.add(id);folderChainIds(id).forEach(parent=>matching.add(parent));
      });
    }
    function nodeHtml(id,level){
      const folder=teamFoldersCache[id];
      if(!folder || !accessible.has(id) || (query && !matching.has(id))) return '';
      const children=(childrenByParent[id]||[]).filter(child=>!query || matching.has(child));
      const expanded=query || workZonePickerExpanded.has(id);
      return `<div class="hetk-folder-pick-node"><label class="hetk-folder-pick-row" style="--folder-level:${level};padding-left:${8+level*22}px">
        ${children.length?`<button type="button" data-workzone-folder-toggle="${escapeAttr(id)}" style="width:24px;height:24px;border:0;background:transparent;color:#54708a;font-weight:900;font-size:18px;cursor:pointer">${expanded?'−':'+'}</button>`:'<span style="display:inline-block;width:24px"></span>'}
        <input class="hetk-workzone-folder-check" type="checkbox" value="${escapeAttr(id)}" ${workZoneSelectedFolderIds.has(id)?'checked':''}>
        <i class="fas fa-folder" style="color:${escapeAttr(folder.color||'#1687ff')}"></i><span>${escapeHtml(folder.name||'Papka')}</span>${children.length?'<small>'+children.length+' ta ichki</small>':''}
        </label>${children.length&&expanded?`<div class="hetk-folder-pick-children">${children.map(child=>nodeHtml(child,level+1)).join('')}</div>`:''}</div>`;
    }
    box.innerHTML=roots.map(id=>nodeHtml(id,0)).join('') || '<div class="hetk-folder-picker-empty">Ruxsat doirasida papka topilmadi.</div>';
    box.querySelectorAll('[data-workzone-folder-toggle]').forEach(btn=>btn.addEventListener('click',event=>{
      event.preventDefault();event.stopPropagation();const id=btn.dataset.workzoneFolderToggle;
      if(workZonePickerExpanded.has(id)) workZonePickerExpanded.delete(id); else workZonePickerExpanded.add(id);
      renderWorkZoneFolderPicker();
    }));
    box.querySelectorAll('.hetk-workzone-folder-check').forEach(cb=>cb.addEventListener('change',()=>{
      const id=cb.value;
      if(cb.checked){
        let parent=teamFoldersCache[id]&&teamFoldersCache[id].parentId,blocked=false,guard=0;
        while(parent&&parent!=='root'&&teamFoldersCache[parent]&&guard<100){if(workZoneSelectedFolderIds.has(parent)){blocked=true;break;}parent=teamFoldersCache[parent].parentId;guard++;}
        if(!blocked){
          workZoneSelectedFolderIds.add(id);
          const descendants=new Set(getChildrenFolderIds(id,teamFoldersCache));
          Array.from(workZoneSelectedFolderIds).forEach(other=>{if(other!==id&&descendants.has(other))workZoneSelectedFolderIds.delete(other);});
        }
      }else workZoneSelectedFolderIds.delete(id);
      renderWorkZoneFolderPicker();
    }));
    const count=byId('hetk-workzone-folder-count'); if(count) count.textContent=workZoneSelectedFolderIds.size+' ta tanlangan';
  }

  function roleHistoryEntry(fromRole,toRole,zone,reason){
    return {fromRole:fromRole||'',toRole:toRole||'',zoneId:zone.id,zoneName:zone.name||'',reason:reason||'U/J Masteri almashtirildi',changedAt:Date.now(),changedBy:currentAccount.uid,changedByName:currentAccount.fullName||currentAccount.login||''};
  }

  function restoredMasterPatch(user){
    const saved=user.preMasterState||{};
    const role=saved.role&&ROLE_DEFS[saved.role]?saved.role:'employee';
    const def=roleDef(role);
    const restoredFolders=saved.folders&&Object.keys(saved.folders).length ? saved.folders : (user.folders||{});
    return {
      role,roleLabel:saved.roleLabel||def.label,level:Number(saved.level||def.level),permissions:saved.permissions||defaultPermissionsForRole(role),
      rootAccess:!!saved.rootAccess,folders:restoredFolders,workZoneId:saved.workZoneId||null,workZoneName:saved.workZoneName||null,
      region:saved.region||buildRegionFromRoots(Object.keys(restoredFolders).filter(id=>restoredFolders[id])),preMasterState:null,active:true,updatedAt:Date.now(),updatedBy:currentAccount.uid
    };
  }

  function stageExistingMasterReplacement(updates,zone,newMasterUid,now,affected,incomingOverride){
    if(!zone || !zone.currentMasterUid || zone.currentMasterUid===newMasterUid) return;
    const oldMasterUid=zone.currentMasterUid;
    const raw=teamUsersCache[oldMasterUid];
    const oldMaster=raw ? Object.assign({uid:oldMasterUid},raw) : null;
    const historyKey=databaseRef.ref('WorkZones/'+zone.id+'/masterHistory').push().key;
    const incoming=incomingOverride||teamUsersCache[newMasterUid]||{};
    updates['WorkZones/'+zone.id+'/masterHistory/'+historyKey]={
      fromUid:oldMasterUid,toUid:newMasterUid||null,
      fromName:oldMaster?(oldMaster.fullName||oldMaster.login||''):'',
      toName:incoming.fullName||incoming.login||'',
      changedAt:now,changedBy:currentAccount.uid,changedByName:currentAccount.fullName||currentAccount.login||''
    };
    if(!oldMaster) return;
    const restore=restoredMasterPatch(oldMaster);
    Object.keys(restore).forEach(key=>updates['users/'+oldMasterUid+'/'+key]=restore[key]);
    const roleHistoryKey=databaseRef.ref('users/'+oldMasterUid+'/roleHistory').push().key;
    updates['users/'+oldMasterUid+'/roleHistory/'+roleHistoryKey]=roleHistoryEntry('master',restore.role,zone,'Masterlik yakunlandi');
    if(affected) affected[oldMasterUid]=Object.assign({},oldMaster,restore,{uid:oldMasterUid});
  }

  function stageMasterPromotionHistory(updates,user,zone,now){
    if(!user || !zone || (user.role==='master' && user.workZoneId===zone.id)) return;
    const preState=user.preMasterState||{
      role:user.role,roleLabel:user.roleLabel||getRoleLabel(user),level:user.level||roleDef(user.role).level,
      permissions:user.permissions||defaultPermissionsForRole(user.role),rootAccess:!!user.rootAccess,
      folders:user.folders||{},workZoneId:user.workZoneId||null,workZoneName:user.workZoneName||null,region:user.region||''
    };
    updates['users/'+user.uid+'/preMasterState']=preState;
    const historyKey=databaseRef.ref('users/'+user.uid+'/roleHistory').push().key;
    updates['users/'+user.uid+'/roleHistory/'+historyKey]=roleHistoryEntry(user.role,'master',zone,'U/J Masteri etib tayinlandi');
  }

  async function saveWorkZoneManager(){
    if(!canManageWorkZones() || !editingWorkZoneId) return;
    const creating=editingWorkZoneId==='__new__';
    const raw=creating?null:teamWorkZonesCache[editingWorkZoneId]; if(!creating&&!raw) return workZoneManagerMessage('error','U/J topilmadi.');
    const zone=creating?{id:databaseRef.ref('WorkZones').push().key,name:'',zoneType:'standard',currentMasterUid:''}:Object.assign({id:editingWorkZoneId},raw);
    if(!creating&&!canCurrentUserUseWorkZone(zone)) return workZoneManagerMessage('error','Bu U/J ni tahrirlashga ruxsatingiz yo‘q.');
    const name=normalizeWorkZoneName(byId('hetk-workzone-manage-name').value);
    const zoneType=byId('hetk-workzone-manage-type').value==='construction'?'construction':'standard';
    const newMasterUid=String(byId('hetk-workzone-manage-master').value||'');
    const selectedRoots=normalizeSelectedFolderRoots(Array.from(workZoneSelectedFolderIds),teamFoldersCache);
    if(name.length<4) return workZoneManagerMessage('error','U/J nomini kiriting.');
    if(newMasterUid!==(zone.currentMasterUid||''))return workZoneManagerMessage('error','Ustani “Boshqa ishga o‘tkazish” orqali tayinlang. Yangi U/J ni avval ustasiz saqlang.');
    if(!selectedRoots.length) return workZoneManagerMessage('error','Kamida bitta papkani tanlang.');
    const accessible=new Set(getAccessibleFolderIds(currentAccount,teamFoldersCache));
    if(selectedRoots.some(id=>!accessible.has(id))) return workZoneManagerMessage('error','Ruxsat berilmagan papkani biriktirib bo‘lmaydi.');
    const duplicate=manageableWorkZones().find(item=>item.id!==zone.id&&String(item.name||'').trim().toLocaleLowerCase('uz')===name.toLocaleLowerCase('uz')&&workZoneRoots(item).some(id=>selectedRoots.includes(id)));
    if(duplicate) return workZoneManagerMessage('error','Shu hududda bunday nomli U/J mavjud.');
    const btn=byId('hetk-workzone-save');setBusy(btn,true,'Saqlanmoqda...');
    try{
      const now=Date.now();const folders={};selectedRoots.forEach(id=>folders[id]=true);
      const oldMasterUid=zone.currentMasterUid||'';
      if(!creating){
        const saved=(await databaseRef.ref('WorkZones/'+zone.id+'/currentMasterUid').once('value')).val();
        if((saved||'')!==oldMasterUid)throw new Error('Usta o‘zgargan. Ro‘yxatni yangilang.');
      }
      const newMaster=Object.assign({uid:newMasterUid},teamUsersCache[newMasterUid]);
      const updates={};const affected={};
      updates['WorkZones/'+zone.id+'/name']=name;
      updates['WorkZones/'+zone.id+'/zoneType']=zoneType;
      updates['WorkZones/'+zone.id+'/folders']=folders;
      updates['WorkZones/'+zone.id+'/currentMasterUid']=newMasterUid;
      updates['WorkZones/'+zone.id+'/updatedAt']=now;
      updates['WorkZones/'+zone.id+'/updatedBy']=currentAccount.uid;
      if(creating){updates['WorkZones/'+zone.id+'/active']=true;updates['WorkZones/'+zone.id+'/createdAt']=now;updates['WorkZones/'+zone.id+'/createdBy']=currentAccount.uid;}

      if(newMasterUid){
        updates['users/'+newMasterUid+'/folders']=folders;
        updates['users/'+newMasterUid+'/workZoneName']=name;
        updates['users/'+newMasterUid+'/region']=name;
        affected[newMasterUid]={...newMaster,folders,workZoneName:name,region:name};
      }
      const zoneAllowed=new Set();selectedRoots.forEach(id=>{zoneAllowed.add(id);getChildrenFolderIds(id,teamFoldersCache).forEach(child=>zoneAllowed.add(child));});
      Object.keys(teamUsersCache).forEach(uid=>{
        const user=teamUsersCache[uid]||{};if(uid===newMasterUid||uid===oldMasterUid||user.workZoneId!==zone.id)return;
        const kept=normalizeSelectedFolderRoots(accountFolderRoots(user).filter(id=>zoneAllowed.has(id)),teamFoldersCache);
        const userFolders={};(kept.length?kept:selectedRoots).forEach(id=>userFolders[id]=true);
        updates['users/'+uid+'/folders']=userFolders;updates['users/'+uid+'/workZoneName']=name;updates['users/'+uid+'/region']=name;updates['users/'+uid+'/updatedAt']=now;updates['users/'+uid+'/updatedBy']=currentAccount.uid;
        affected[uid]=Object.assign({uid},user,{folders:userFolders,workZoneName:name,region:name,updatedAt:now,updatedBy:currentAccount.uid});
      });
      await databaseRef.ref().update(updates);
      const previousAffected={};
      Object.keys(affected).forEach(uid=>{
        previousAffected[uid]=teamUsersCache[uid]||null;
        teamUsersCache[uid]=affected[uid];
      });
      refreshTeamUI(selectedTeamUid);
      if(window.HETKData){
        for(const uid of Object.keys(affected))await window.HETKData.syncUserAccess(uid,affected[uid],previousAffected[uid]);
      }
      for(const uid of Object.keys(affected)) await safeSyncEmployeeTelegram(uid,affected[uid],{showError:false});
      workZoneManagerMessage('success',creating?'U/J yaratildi. Ustani buyruq orqali tayinlang.':'U/J ma’lumotlari, papkalari va Masteri saqlandi.');
      setTimeout(()=>closeWorkZoneManager(),500);
    }catch(e){workZoneManagerMessage('error',friendlyAuthError(e));}
    finally{setBusy(btn,false);}
  }

  function openCreateUserEditor(){
    if(!hasPermission('createUsers') || !getCreatableRoles().length) return;
    userEditorMode='create'; editingTeamUid=null;
    byId('hetk-user-editor-title').textContent='Yangi hodim / admin';
    byId('hetk-user-editor-subtitle').textContent='Faqat o‘zingizdan quyi lavozim va o‘zingiz ko‘ra oladigan papkalarni bera olasiz.';
    byId('hetk-user-fullname').value='';byId('hetk-user-fullname').readOnly=false;
    byId('hetk-user-phone').value='';byId('hetk-user-phone').readOnly=false;
    byId('hetk-user-gender').value='male';byId('hetk-user-gender').disabled=false;
    byId('hetk-user-login').value='';byId('hetk-user-login').readOnly=false;
    byId('hetk-user-password').value='';byId('hetk-user-password2').value='';
    document.querySelectorAll('.hetk-create-password').forEach(x => x.style.display='');
    editorFolderLimitRoots=null;editorFolderLocked=false;
    editorSelectedFolderIds=new Set();folderPickerExpanded=new Set();
    workZoneTreeExpanded=new Set();
    workZoneTreeInitialized=false;
    const zoneTreeSearch=byId('hetk-user-workzone-tree-search');if(zoneTreeSearch)zoneTreeSearch.value='';
    const folderSearch=byId('hetk-user-folder-search');if(folderSearch) folderSearch.value='';
    fillRoleOptions(getCreatableRoles()[0],true);
    renderUserFolderPicker([]);
    refreshWorkZoneEditor();
    editorMessage('','');
    byId('hetk-user-editor').hidden=false;
    document.body.classList.add('hetk-user-editor-open');
  }

  function openEditUserEditor(uid){
    const raw=teamUsersCache[uid];
    if(!raw) return;
    const u=Object.assign({uid},raw);
    if(!(canManageTarget(u,'permissions') || canManageTarget(u,'edit'))) return;
    userEditorMode='edit';editingTeamUid=uid;
    const dataOnly=currentAccount.role==='document_technician';
    byId('hetk-user-editor-title').textContent=dataOnly?'Hodim ma’lumotlarini tahrirlash':'Hodim ruxsatlarini tahrirlash';
    byId('hetk-user-editor-subtitle').textContent=dataOnly?'F.I.Sh., telefon va jins ma’lumotlari tahrirlanadi. Lavozim hamda hudud o‘zgarmaydi.':'Lavozim va papka ruxsatlari faqat sizning vakolatingiz doirasida o‘zgartiriladi.';
    const canEditCore=canManageTarget(u,'edit');
    byId('hetk-user-fullname').value=u.fullName || '';byId('hetk-user-fullname').readOnly=!canEditCore;
    byId('hetk-user-phone').value=u.phone || '';byId('hetk-user-phone').readOnly=!canEditCore;
    byId('hetk-user-gender').value=normalizeGender(u.gender);byId('hetk-user-gender').disabled=!canEditCore;
    byId('hetk-user-login').value=u.login || '';byId('hetk-user-login').readOnly=true;
    document.querySelectorAll('.hetk-create-password').forEach(x => x.style.display='none');
    editorFolderLimitRoots=dataOnly?accountFolderRoots(u):null;editorFolderLocked=dataOnly;
    editorSelectedFolderIds=new Set();folderPickerExpanded=new Set();
    workZoneTreeExpanded=new Set();
    workZoneTreeInitialized=false;
    const zoneTreeSearch=byId('hetk-user-workzone-tree-search');if(zoneTreeSearch)zoneTreeSearch.value='';
    const folderSearch=byId('hetk-user-folder-search');if(folderSearch) folderSearch.value='';
    fillRoleOptions(u.role,false);
    renderUserFolderPicker(accountFolderRoots(u));
    refreshWorkZoneEditor(u.workZoneId || '');
    editorMessage('','');
    byId('hetk-user-editor').hidden=false;
    document.body.classList.add('hetk-user-editor-open');
  }

  function closeUserEditor(){
    const el=byId('hetk-user-editor');
    if(el) el.hidden=true;
    document.body.classList.remove('hetk-user-editor-open');
    editorFolderLimitRoots=null;editorFolderLocked=false;
    editorMessage('','');
  }

  function buildRegionFromRoots(roots){
    if(!roots || !roots.length) return 'Hudud biriktirilmagan';
    if(roots.length===1) return folderPath(roots[0]) || ((teamFoldersCache[roots[0]] && teamFoldersCache[roots[0]].name) || 'Hudud');
    return roots.length + ' ta hudud / papka';
  }

  function districtOrCityFolderId(folderId){
    let current=folderId,guard=0;
    while(current&&current!=='root'&&teamFoldersCache[current]&&guard<100){
      const name=String(teamFoldersCache[current].name||'').toLocaleLowerCase('uz');
      if(isBranchName(name)) return '';
      if(/(^|\s)(tet|shet|tuman|shahar)(\s|$)|elektr.*tarmoq/.test(name))return current;
      current=teamFoldersCache[current].parentId;guard++;
    }
    return '';
  }

  function isDistrictOrCityScope(folderId){
    return Boolean(districtOrCityFolderId(folderId));
  }

  function secondaryAuth(){
    const name='HETKUserCreator';
    let app=(firebase.apps || []).find(a => a.name===name);
    if(!app) app=firebase.initializeApp(firebase.app().options,name);
    return app.auth();
  }

  async function saveUserEditor(){
    const btn=byId('hetk-user-save');
    const fullName=String(byId('hetk-user-fullname').value||'').trim();
    let phone=String(byId('hetk-user-phone').value||'').trim();
    const smsPhone=normalizeSmsPhone(phone);
    if(smsPhone) phone=smsPhone;
    const gender=normalizeGender(byId('hetk-user-gender').value);
    const login=normalizeLogin(byId('hetk-user-login').value);
    const role=byId('hetk-user-role').value;
    const dispatcherRole=DISPATCHER_GROUP_ROLES.has(role);
    let selectedRoots=normalizeSelectedFolderRoots(getEditorSelectedFolders(),teamFoldersCache);
    if(fullName.length<3) return editorMessage('error','F.I.Sh ni to‘liq kiriting.');
    if(userEditorMode==='create' && !smsPhone) return editorMessage('error','SMS yuborish uchun hodimning telefon raqamini +998 formatida kiriting.');
    if(userEditorMode==='create' && login.length<3) return editorMessage('error','Login kamida 3 ta belgidan iborat bo‘lsin.');
    if(byId('hetk-role-search')?.value.trim()) return editorMessage('error','Qidiruv natijasidan lavozimni tanlang yoki qidiruvni tozalang.');
    if(!ROLE_DEFS[role]) return editorMessage('error','Lavozimni tanlang.');
    if(userEditorMode==='create' && !getCreatableRoles().includes(role)) return editorMessage('error','Bu lavozimni yaratishga ruxsatingiz yo‘q.');

    const supportsZone=role==='master' || role==='electrician' || optionalZoneRoles.has(role);
    const requiresZone=role==='master' || role==='electrician';
    let zoneChoice=supportsZone ? getSelectedWorkZoneId() : '';
    let zone=null, zoneName='', newZoneName='', newZoneType='standard';
    if(supportsZone && zoneChoice){
      if(zoneChoice==='__new__'){
        if(!canCreateNewWorkZoneForRole(role)) return editorMessage('error','Yangi U/J yaratishga ruxsatingiz yo‘q.');
        newZoneName=normalizeWorkZoneName(byId('hetk-user-workzone-new-name').value);
        newZoneType=(byId('hetk-user-workzone-new-type')&&byId('hetk-user-workzone-new-type').value)==='construction'?'construction':'standard';
        if(newZoneName.length<4) return editorMessage('error','U/J nomini kiriting. Masalan: Zarafshon U/J');
        zoneName=newZoneName;
      }else{
        zone=getWorkZoneById(zoneChoice);
        if(!zone || !canCurrentUserUseWorkZone(zone)) return editorMessage('error','Bu U/J sizning ruxsatingiz doirasida emas.');
        zoneName=zone.name || 'U/J';
        const zoneRoots=workZoneRoots(zone);
        if(role==='master' && zoneRoots.length) selectedRoots=normalizeSelectedFolderRoots(zoneRoots,teamFoldersCache);
        if(role==='electrician' || optionalZoneRoles.has(role)){
          const allowed=new Set(workZoneAccessibleIds(zone));
          if(selectedRoots.some(id=>!allowed.has(id))) return editorMessage('error',role==='tractor_operator'?'Traktorchiga faqat tanlangan U/J hududi ichidan papka berish mumkin.':role==='driver'?'Haydovchiga faqat tanlangan U/J hududi ichidan papka berish mumkin.':'Elektromontyorga faqat o‘z U/J hududi ichidan papka berish mumkin.');
          if(!selectedRoots.length && zoneRoots.length) selectedRoots=normalizeSelectedFolderRoots(zoneRoots,teamFoldersCache);
        }
      }
    }
    if(requiresZone && !zoneChoice) return editorMessage('error','Ustalik joyini (U/J) tanlang.');

    const myAccessible=new Set(getAccessibleFolderIds(currentAccount,teamFoldersCache));
    if(!selectedRoots.length) return editorMessage('error','Kamida bitta papka / hududni tanlang.');
    if(role==='document_technician'&&selectedRoots.some(id=>!isDistrictOrCityScope(id))) return editorMessage('error','Hujjatlar bo‘yicha texnik faqat tuman yoki shahar papkasiga biriktiriladi.');
    if(specialistTitles[role]?.[0]==='district' && selectedRoots.some(id=>!isDistrictOrCityScope(id))) return editorMessage('error','Bu lavozim uchun TET yoki ShET hududini tanlang.');
    if(role==='storekeeper'&&selectedRoots.some(id=>!isDistrictOrCityScope(id))) return editorMessage('error','Omborchi uchun tuman yoki shahar papkasini tanlang.');
    if(role==='accountant'&&selectedRoots.some(id=>!isDistrictOrCityScope(id))) return editorMessage('error','Hisobchi faqat tuman/shahar RES papkasiga biriktiriladi.');
    if(role==='duty_electrician'&&(selectedRoots.length!==1 || districtOrCityFolderId(selectedRoots[0])!==selectedRoots[0])) return editorMessage('error','Navbatchi elektromontyor uchun faqat bitta tuman/shahar RES yoki ShET papkasini tanlang. U/J papkasi tanlanmaydi.');
    if(selectedRoots.some(id => !myAccessible.has(id))) return editorMessage('error','Sizga ruxsat berilmagan papkani biriktirib bo‘lmaydi.');
    const foldersObj={}; selectedRoots.forEach(id => foldersObj[id]=true);
    const def=roleDef(role);
    const patch={
      fullName,phone,gender,role,roleLabel:def.label,level:def.level,
      region:zoneChoice ? zoneName : buildRegionFromRoots(selectedRoots),
      rootAccess:false,folders:foldersObj,
      permissions:defaultPermissionsForRole(role),updatedAt:Date.now(),updatedBy:currentAccount.uid
    };
    if(currentAccount.role==='super_admin'){
      const selectedService=byId('hetk-service-select')?.value;
      patch.branchService=!zoneChoice && canChooseService(role,selectedRoots) && Object.prototype.hasOwnProperty.call(branchServices,selectedService) ? selectedService : null;
    }
    if(supportsZone && zoneChoice){ patch.workZoneId=zoneChoice==='__new__' ? '' : zoneChoice; patch.workZoneName=zoneName; }
    else { patch.workZoneId=null;patch.workZoneName=null; }

    const confirmMasterReplacement=(z,targetUid) => {
      if(role!=='master' || !z || !z.currentMasterUid || z.currentMasterUid===targetUid) return true;
      throw new Error('U/J band. Boshqa ishga o‘tkazish orqali ustani almashtiring.');
    };

    setBusy(btn,true,userEditorMode==='create'?'Yaratilmoqda...':'Saqlanmoqda...');
    try{
      const replacementAffected={};
      if(userEditorMode==='create'){
        if(window.HETKTransfers?.single(role)&&role!=='master'&&Object.values(teamUsersCache).some(u=>u.active!==false&&u.role===role&&selectedRoots.some(id=>u.folders?.[id])))
          throw new Error('Lavozim band. “Boshqa ishga o‘tkazish” orqali almashtiring.');
        const pass1=byId('hetk-user-password').value, pass2=byId('hetk-user-password2').value;
        if(pass1.length<6) throw new Error('Parol kamida 6 ta belgidan iborat bo‘lsin.');
        if(pass1!==pass2) throw new Error('Parollar bir xil emas.');
        if(role==='master' && zone && !confirmMasterReplacement(zone,'')) throw new Error('Master almashtirish bekor qilindi.');
        if(await loginAlreadyExists(login,'')) throw new Error('Bu login avval mavjud. Boshqa login kiriting.');
        const sec=secondaryAuth();
        let cred=null;
        let accountCommitted=false;
        try{
          const internalEmail = makeInternalAuthEmail();
          cred=await sec.createUserWithEmailAndPassword(internalEmail,pass1);
          const uid=cred.user.uid;
          const now=Date.now();
          let finalZoneId=patch.workZoneId;
          const updates={};
          if(role==='master' && zoneChoice==='__new__'){
            finalZoneId=databaseRef.ref('WorkZones').push().key;
            updates['WorkZones/'+finalZoneId]={
              name:newZoneName,zoneType:newZoneType,active:true,folders:foldersObj,currentMasterUid:uid,
              createdAt:now,createdBy:currentAccount.uid,updatedAt:now,updatedBy:currentAccount.uid
            };
          }else if(role==='master' && zone){
            finalZoneId=zone.id;
            updates['WorkZones/'+zone.id+'/currentMasterUid']=uid;
            updates['WorkZones/'+zone.id+'/updatedAt']=now;
            updates['WorkZones/'+zone.id+'/updatedBy']=currentAccount.uid;
            if(!workZoneRoots(zone).length) updates['WorkZones/'+zone.id+'/folders']=foldersObj;
            stageExistingMasterReplacement(updates,zone,uid,now,replacementAffected,{fullName,login});
          }
          const account=Object.assign({},patch,{
            uid,login,authEmail:internalEmail,active:true,createdAt:now,createdBy:currentAccount.uid,
            createdByName:currentAccount.fullName || currentAccount.login || 'Admin',lastLoginAt:0,photoData:null,
            safety:PERMIT_EXEMPT_ROLES.has(role)?null:defaultSafetyRecord(),disciplinaryActions:{}
          });
          if(supportsZone && zoneChoice){account.workZoneId=finalZoneId;account.workZoneName=zoneName;account.region=zoneName;}
          updates['users/'+uid]=account;
          updates['loginIndex/'+loginIndexKey(login)]={uid,login,authEmail:internalEmail,active:true,updatedAt:now};
          await databaseRef.ref().update(updates);
          if(window.HETKData){
            try{
              await window.HETKData.syncUserAccess(uid,account,null);
            }catch(indexError){
              // Hududiy indeks yozilmasa foydalanuvchini chala holatda qoldirmaymiz.
              try{
                const rollback={};
                rollback['users/'+uid]=null;
                rollback['loginIndex/'+loginIndexKey(login)]=null;
                await databaseRef.ref().update(rollback);
              }catch(rollbackError){
                console.error('YARATILGAN HODIMNI ORTGA QAYTARISH XATOSI:',rollbackError);
              }
              throw new Error('Hodimning hududiy ruxsatlarini saqlab bo‘lmadi: '+(indexError.message||indexError));
            }
          }
          accountCommitted=true;
          teamUsersCache[uid]=account;
          selectedTeamUid=uid;
          refreshTeamUI(uid);
          Object.assign(account,await safeSyncEmployeeTelegram(uid,account,{replaceDefaultPhoto:true,allowCreate:true,showError:true}));
          teamUsersCache[uid]=account;
          refreshTeamUI(uid);
          for(const oldUid of Object.keys(replacementAffected)) await safeSyncEmployeeTelegram(oldUid,replacementAffected[oldUid],{showError:false});
          try{ await cred.user.updateProfile({displayName:fullName}); }catch(_e){}
          try{await sec.signOut();}catch(_e){}
          closeUserEditor();
          try{ openNewAccountSms({fullName,phone,login,password:pass1}); }
          catch(smsError){ console.warn('SMS ilovasi ochilmadi:',smsError); }
        }catch(e){
          if(!accountCommitted && cred && cred.user){ try{ await cred.user.delete(); }catch(_e){} }
          try{ await sec.signOut(); }catch(_e){}
          throw e;
        }
      }else{
        const raw=teamUsersCache[editingTeamUid];
        if(window.HETKData){
          const fresh=(await window.HETKData.readUsers(true)).val()[editingTeamUid];
          if(!fresh||fresh.role!==raw?.role||fresh.transferId!==raw?.transferId)throw new Error('Xodim ma’lumoti o‘zgargan. Ro‘yxatni yangilang.');
        }
        if(!raw) throw new Error('Hodim topilmadi.');
        const target=Object.assign({uid:editingTeamUid},raw);
        if(!(canManageTarget(target,'permissions') || canManageTarget(target,'edit'))) throw new Error('Bu hodimni tahrirlashga ruxsat yo‘q.');
        if(role!==target.role||((zoneChoice||'')!==(target.workZoneId||'')&&supportsZone)||
          (canManageTarget(target,'edit')&&currentAccount.role!=='document_technician'&&JSON.stringify(Object.keys(target.folders||{}).filter(k=>target.folders[k]).sort())!==JSON.stringify([...selectedRoots].sort())))
          throw new Error('Lavozim, hudud yoki U/J ni “Boshqa ishga o‘tkazish” orqali o‘zgartiring.');
        if(role!==target.role && !canManageTarget(target,'role')) throw new Error('Lavozimni o‘zgartirishga ruxsat yo‘q.');
        if(role!==target.role && !getCreatableRoles().includes(role)) throw new Error('Bu lavozimni bera olmaysiz.');
        const dataOnly=currentAccount.role==='document_technician';
        if(dataOnly){
          const limitedPatch={fullName,phone,gender,updatedAt:Date.now(),updatedBy:currentAccount.uid};
          const changes=[];
          if(String(target.fullName||'')!==fullName)changes.push('F.I.Sh.');
          if(String(target.phone||'')!==phone)changes.push('telefon raqami');
          if(normalizeGender(target.gender)!==gender)changes.push('jinsi');
          if(!changes.length){closeUserEditor();return;}
          const auditId=databaseRef.ref(`EmployeeProfileAudit/${editingTeamUid}`).push().key;
          const noticeId=databaseRef.ref(`UserNotifications/${editingTeamUid}`).push().key;
          const actorName=currentAccount.fullName||currentAccount.login||'Hujjatlar bo‘yicha texnik';
          const audit={id:auditId,targetUid:editingTeamUid,targetName:target.fullName||target.login||'Hodim',actorUid:currentAccount.uid,actorName,actorRole:getRoleLabel(currentAccount),changes,createdAt:limitedPatch.updatedAt};
          const updates={};Object.keys(limitedPatch).forEach(key=>updates[`users/${editingTeamUid}/${key}`]=limitedPatch[key]);
          updates[`EmployeeProfileAudit/${editingTeamUid}/${auditId}`]=audit;
          updates[`UserNotifications/${editingTeamUid}/${noticeId}`]={id:noticeId,kind:'activity',action:'profile_data_updated',read:false,title:'Shaxsiy ma’lumotlaringiz tahrirlandi',actorUid:currentAccount.uid,actorName,actorRole:getRoleLabel(currentAccount),commentText:`${actorName} quyidagi ma’lumotlarni yangiladi: ${changes.join(', ')}.`,changes,createdAt:limitedPatch.updatedAt,expiresAt:limitedPatch.updatedAt+365*24*60*60*1000};
          await databaseRef.ref().update(updates);
          const updatedTarget=Object.assign({},target,limitedPatch,{uid:editingTeamUid});
          if(window.HETKData){
            try{
              await window.HETKData.syncUserField(editingTeamUid,updatedTarget,'fullName',fullName);
              await window.HETKData.syncUserField(editingTeamUid,updatedTarget,'phone',phone);
              await window.HETKData.syncUserField(editingTeamUid,updatedTarget,'gender',gender);
              await window.HETKData.syncUserField(editingTeamUid,updatedTarget,'updatedAt',limitedPatch.updatedAt);
              await window.HETKData.syncUserField(editingTeamUid,updatedTarget,'updatedBy',currentAccount.uid);
            }catch(indexError){console.warn('Hodim indeksi yangilanmadi:',indexError);}
          }
          teamUsersCache[editingTeamUid]=updatedTarget;
          refreshTeamUI(editingTeamUid);
          await safeSendBrowserPush([editingTeamUid],'notifications','Shaxsiy ma’lumotlaringiz tahrirlandi',`${actorName}: ${changes.join(', ')}`,{action:'profile_data_updated'});
          closeUserEditor();
          return;
        }
        if(!canManageTarget(target,'edit')){
          patch.fullName=target.fullName || '';
          patch.phone=target.phone || '';
          patch.gender=normalizeGender(target.gender);
          patch.role=target.role;
          patch.roleLabel=target.roleLabel || roleDef(target.role).label;
          patch.level=target.level || roleDef(target.role).level;
          patch.permissions=target.permissions || defaultPermissionsForRole(target.role);
          patch.workZoneId=target.workZoneId || null;
          patch.workZoneName=target.workZoneName || null;
          patch.region=target.region || buildRegionFromRoots(selectedRoots);
        }
        const updates={};
        let finalZoneId=patch.workZoneId;
        if(patch.role===target.role && target.permissions) patch.permissions=target.permissions;
        if(patch.role!==target.role && !('branchService' in patch)) patch.branchService=null;
        const oldZone=target.workZoneId ? getWorkZoneById(target.workZoneId) : null;
        if(canManageTarget(target,'edit') && supportsZone){
          if(role==='master' && zone && !confirmMasterReplacement(zone,target.uid)) throw new Error('Master almashtirish bekor qilindi.');
          if(role==='master' && zoneChoice==='__new__'){
            finalZoneId=databaseRef.ref('WorkZones').push().key;
            updates['WorkZones/'+finalZoneId]={name:newZoneName,zoneType:newZoneType,active:true,folders:foldersObj,currentMasterUid:target.uid,createdAt:Date.now(),createdBy:currentAccount.uid,updatedAt:Date.now(),updatedBy:currentAccount.uid};
            stageMasterPromotionHistory(updates,target,{id:finalZoneId,name:newZoneName},Date.now());
          }else{
            finalZoneId=zoneChoice;
            if(role==='master' && zone){
              const changeTime=Date.now();
              updates['WorkZones/'+zone.id+'/currentMasterUid']=target.uid;
              updates['WorkZones/'+zone.id+'/updatedAt']=changeTime;
              updates['WorkZones/'+zone.id+'/updatedBy']=currentAccount.uid;
              if(!workZoneRoots(zone).length) updates['WorkZones/'+zone.id+'/folders']=foldersObj;
              stageExistingMasterReplacement(updates,zone,target.uid,changeTime,replacementAffected);
              stageMasterPromotionHistory(updates,target,zone,changeTime);
            }
          }
          patch.workZoneId=zoneChoice ? finalZoneId : null;
          patch.workZoneName=zoneChoice ? zoneName : null;
          patch.region=zoneChoice ? zoneName : buildRegionFromRoots(selectedRoots);
        }
        if(canManageTarget(target,'edit') && oldZone && target.role==='master' && (role!=='master' || finalZoneId!==target.workZoneId) && oldZone.currentMasterUid===target.uid){
          const changeTime=Date.now();
          updates['WorkZones/'+oldZone.id+'/currentMasterUid']=null;
          updates['WorkZones/'+oldZone.id+'/updatedAt']=changeTime;
          updates['WorkZones/'+oldZone.id+'/updatedBy']=currentAccount.uid;
          const zoneHistoryKey=databaseRef.ref('WorkZones/'+oldZone.id+'/masterHistory').push().key;
          updates['WorkZones/'+oldZone.id+'/masterHistory/'+zoneHistoryKey]={fromUid:target.uid,toUid:null,fromName:target.fullName||target.login||'',toName:'',changedAt:changeTime,changedBy:currentAccount.uid,changedByName:currentAccount.fullName||currentAccount.login||''};
          if(role!=='master'){
            const userHistoryKey=databaseRef.ref('users/'+target.uid+'/roleHistory').push().key;
            updates['users/'+target.uid+'/roleHistory/'+userHistoryKey]=roleHistoryEntry('master',role,oldZone,'Masterlik yakunlandi');
            updates['users/'+target.uid+'/preMasterState']=null;
          }
        }
        // Stage 2 da Master yaratgan eski "Hodim"larni bir marta Elektromontyorga o'tkazamiz.
        if(canManageTarget(target,'edit') && role==='master' && finalZoneId){
          Object.keys(teamUsersCache).forEach(childUid=>{
            const child=teamUsersCache[childUid] || {};
            if(child.role==='employee' && child.createdBy===target.uid && !child.workZoneId){
              updates['users/'+childUid+'/role']='electrician';
              updates['users/'+childUid+'/roleLabel']=ROLE_DEFS.electrician.label;
              updates['users/'+childUid+'/level']=ROLE_DEFS.electrician.level;
              updates['users/'+childUid+'/permissions']=defaultPermissionsForRole('electrician');
              updates['users/'+childUid+'/workZoneId']=finalZoneId;
              updates['users/'+childUid+'/workZoneName']=zoneName;
              updates['users/'+childUid+'/region']=zoneName;
              updates['users/'+childUid+'/updatedAt']=Date.now();
              updates['users/'+childUid+'/updatedBy']=currentAccount.uid;
            }
          });
        }
        if(patch.role!==target.role && PERMIT_EXEMPT_ROLES.has(patch.role)){
          const previous=safetyRecord(target);
          if(previous.publicEnabled && /^[A-Za-z0-9_-]+$/.test(previous.publicCode) && previous.publicCode){
            updates['PublicPermits/'+previous.publicCode+'/active']=false;
            patch.safety={...target.safety,publicEnabled:false};
          }
        }
        Object.keys(patch).forEach(key => { updates['users/'+editingTeamUid+'/'+key]=patch[key]; });
        await databaseRef.ref().update(updates);
        const updatedTarget=Object.assign({},target,patch,{uid:editingTeamUid});
        teamUsersCache[editingTeamUid]=updatedTarget;
        refreshTeamUI(editingTeamUid);
        if(window.HETKData)await window.HETKData.syncUserAccess(editingTeamUid,updatedTarget,target);
        const genderChanged=normalizeGender(target.gender)!==normalizeGender(updatedTarget.gender);
        const syncedTarget=await safeSyncEmployeeTelegram(editingTeamUid,updatedTarget,{replaceDefaultPhoto:genderChanged && updatedTarget.telegramPhotoKind!=='custom',showError:true});
        teamUsersCache[editingTeamUid]=Object.assign({},updatedTarget,syncedTarget);
        refreshTeamUI(editingTeamUid);
        for(const oldUid of Object.keys(replacementAffected)) await safeSyncEmployeeTelegram(oldUid,replacementAffected[oldUid],{showError:false});
        closeUserEditor();
      }
    }catch(e){
      editorMessage('error',friendlyAuthError(e));
      if(e && e.message && !String(e.message).startsWith('Firebase:')) editorMessage('error',e.message);
    }finally{setBusy(btn,false);}
  }

  async function toggleUserActive(uid){
    const raw=teamUsersCache[uid];
    if(!raw || userActiveTogglePending.has(uid)) return;
    const u=Object.assign({uid},raw);
    if(!canManageTarget(u,'deactivate')) return;
    const next=u.active===false;
    const text=next ? 'Ushbu foydalanuvchini qayta faollashtirasizmi?' : 'Ushbu foydalanuvchini bloklaysizmi? Login saqlanadi, lekin tizimga kira olmaydi. Keyin xohlasangiz qayta faollashtirish yoki butunlay o‘chirish mumkin.';
    if(!confirm(text)) return;
    const changedAt=Date.now();
    const changed=Object.assign({},u,{active:next,updatedAt:changedAt,updatedBy:currentAccount.uid});
    // Tugma tasdiqlangach statusni server, indeks va Telegramni kutmasdan
    // shu zahoti almashtiramiz. Asosiy Firebase yozuvi bajarilmasa ortga qaytadi.
    userActiveTogglePending.add(uid);
    teamUsersCache[uid]=changed;
    refreshTeamUI(uid);
    const updates={};
    updates['users/'+uid+'/active']=next;
    updates['users/'+uid+'/updatedAt']=changedAt;
    updates['users/'+uid+'/updatedBy']=currentAccount.uid;
    if(u.login) updates['loginIndex/'+loginIndexKey(u.login)+'/active']=next;
    if(!next && u.role==='master' && u.workZoneId){
      const zone=getWorkZoneById(u.workZoneId);
      if(zone && zone.currentMasterUid===uid){
        updates['WorkZones/'+u.workZoneId+'/currentMasterUid']=null;
        updates['WorkZones/'+u.workZoneId+'/updatedAt']=Date.now();
        updates['WorkZones/'+u.workZoneId+'/updatedBy']=currentAccount.uid;
      }
    }
    let databaseCommitted=false;
    try{
      await databaseRef.ref().update(updates);
      databaseCommitted=true;
      if(window.HETKData)await window.HETKData.syncUserAccess(uid,changed,u);
      const synced=await safeSyncEmployeeTelegram(uid,changed,{showError:true});
      teamUsersCache[uid]=Object.assign({},changed,synced);
    }catch(error){
      if(!databaseCommitted) teamUsersCache[uid]=u;
      else teamUsersCache[uid]=changed;
      alert(databaseCommitted
        ? 'Hodim holati bazada o‘zgardi, lekin hududiy indeksni yangilashda xato bo‘ldi: '+friendlyAuthError(error)
        : 'Hodim holatini o‘zgartirib bo‘lmadi: '+friendlyAuthError(error));
    }finally{
      userActiveTogglePending.delete(uid);
      refreshTeamUI(uid);
    }
  }

  async function deleteUserPermanently(uid){
    const raw=teamUsersCache[uid];
    if(!raw) return;
    const u=Object.assign({uid},raw);
    if(!canManageTarget(u,'deactivate')) return;
    if(u.active!==false){
      alert('Butunlay o‘chirishdan oldin foydalanuvchini bloklang.');
      return;
    }
    const name=u.fullName || u.login || 'Foydalanuvchi';
    if(!confirm(`${name} tizim ro‘yxatidan butunlay o‘chiriladi.

Bu amalni ortga qaytarib bo‘lmaydi. Davom etasizmi?`)) return;
    const now=Date.now();
    const updates={};
    updates['DeletedUsers/'+uid]={
      uid,login:u.login||'',fullName:u.fullName||'',phone:u.phone||'',role:u.role||'',roleLabel:u.roleLabel||'',
      workZoneId:u.workZoneId||'',workZoneName:u.workZoneName||'',region:u.region||'',deletedAt:now,
      deletedBy:currentAccount.uid,deletedByName:currentAccount.fullName||currentAccount.login||'Admin'
    };
    updates['users/'+uid]=null;
    if(u.login) updates['loginIndex/'+loginIndexKey(u.login)]=null;
    Object.keys(teamWorkZonesCache || {}).forEach(zoneId=>{
      const z=teamWorkZonesCache[zoneId];
      if(z && z.currentMasterUid===uid){
        updates['WorkZones/'+zoneId+'/currentMasterUid']=null;
        updates['WorkZones/'+zoneId+'/updatedAt']=now;
        updates['WorkZones/'+zoneId+'/updatedBy']=currentAccount.uid;
      }
    });
    await databaseRef.ref().update(updates);
    delete teamUsersCache[uid];
    if(selectedTeamUid===uid){
      selectedTeamUid=null;
      const box=byId('hetk-team-detail');
      if(box) box.innerHTML='<div class="hetk-team-empty"><i class="fas fa-user-times"></i><h4>Foydalanuvchi o‘chirildi</h4><p>Ro‘yxatdan boshqa hodimni tanlang.</p></div>';
    }
    refreshTeamUI();
    if(window.HETKData)await window.HETKData.syncUserAccess(uid,null,u);
    await deleteEmployeePost(u.telegramEmployeeMessageId);
    alert('Foydalanuvchi tizim ro‘yxatidan o‘chirildi.');
  }

  function installLogoutButton(){
    const menu = byId('profile-more-menu');
    if(!menu || byId('hetk-profile-logout')) return;
    const btn = document.createElement('button');
    btn.id = 'hetk-profile-logout';
    btn.type = 'button';
    btn.innerHTML = '<i class="fas fa-sign-out-alt"></i> Tizimdan chiqish';
    btn.addEventListener('click', async () => {
      if(window.closeProfileModule) window.closeProfileModule();
      try{await signOutWithPushCleanup();}
      catch(error){alert('Tizimdan chiqilmadi: push qurilmasini bekor qilish talab etiladi. Internetni tekshirib qayta urinib ko‘ring. '+(error&&error.message||''));}
    });
    menu.appendChild(btn);
  }

  function clearLoginFieldErrors(){
    ['hetk-login-field','hetk-login-password-field'].forEach(id=>{const el=byId(id);if(el) el.classList.remove('has-error');});
    ['hetk-login-error','hetk-login-password-error'].forEach(id=>{const el=byId(id);if(el) el.textContent='';});
  }

  function setLoginFieldError(which,text){
    const field=byId(which==='login'?'hetk-login-field':'hetk-login-password-field');
    const err=byId(which==='login'?'hetk-login-error':'hetk-login-password-error');
    if(field) field.classList.add('has-error');
    if(err) err.textContent=text||'';
    const input=byId(which==='login'?'hetk-edit-login':'hetk-login-current-password');
    if(input){input.focus(); try{input.scrollIntoView({behavior:'smooth',block:'center'});}catch(_e){}}
  }

  async function saveProfileChanges(){
    if(!currentAccount || !auth.currentUser) return;
    const name = String(byId('hetk-edit-name').value || '').trim();
    const phone = String(byId('hetk-edit-phone').value || '').trim();
    const gender = normalizeGender(byId('hetk-edit-gender') && byId('hetk-edit-gender').value);
    const oldLogin = normalizeLogin(currentAccount.login || '');
    const newLogin = normalizeLogin(byId('hetk-edit-login').value || '');
    const loginPassword = String(byId('hetk-login-current-password').value || '');
    const status = byId('hetk-profile-save-status');
    clearLoginFieldErrors();
    if(name.length < 3){ status.className='hetk-account-status error'; status.textContent='F.I.Sh ni to‘liq kiriting.'; return; }
    if(newLogin.length < 3){ status.className='hetk-account-status error'; status.textContent='Login kamida 3 ta belgidan iborat bo‘lsin.'; setLoginFieldError('login','Login kamida 3 ta belgidan iborat bo‘lsin.'); return; }
    const loginChanged = newLogin !== oldLogin;
    if(loginChanged && !loginPassword){ status.className='hetk-account-status error'; status.textContent='Login o‘zgargan. Hozirgi parolingizni kiriting.'; setLoginFieldError('password','Loginni saqlash uchun hozirgi parol majburiy.'); return; }
    const btn = byId('hetk-save-profile');
    setBusy(btn,true,'Saqlanmoqda...');
    try{
      const authEmail = String(auth.currentUser.email || currentAccount.authEmail || '');
      if(!authEmail) throw new Error('Ichki autentifikatsiya emaili topilmadi. Qayta kirib ko‘ring.');

      if(loginChanged){
        if(await loginAlreadyExists(newLogin, auth.currentUser.uid)) throw new Error('Bu login boshqa foydalanuvchida mavjud.');
        const credential = firebase.auth.EmailAuthProvider.credential(authEmail, loginPassword);
        await auth.currentUser.reauthenticateWithCredential(credential);
      }

      const now = Date.now();
      const oldGender=normalizeGender(currentAccount.gender);
      const patch = {fullName:name,phone,gender,login:newLogin,authEmail,updatedAt:now};
      const updates = {};
      updates['users/' + auth.currentUser.uid + '/fullName'] = name;
      updates['users/' + auth.currentUser.uid + '/phone'] = phone;
      updates['users/' + auth.currentUser.uid + '/gender'] = gender;
      updates['users/' + auth.currentUser.uid + '/login'] = newLogin;
      updates['users/' + auth.currentUser.uid + '/authEmail'] = authEmail;
      updates['users/' + auth.currentUser.uid + '/updatedAt'] = now;
      updates['loginIndex/' + loginIndexKey(newLogin)] = {uid:auth.currentUser.uid,login:newLogin,authEmail,active:currentAccount.active!==false,updatedAt:now};
      if(loginChanged && oldLogin) updates['loginIndex/' + loginIndexKey(oldLogin)] = null;
      await databaseRef.ref().update(updates);

      await auth.currentUser.updateProfile({displayName:name});
      currentAccount = Object.assign({},currentAccount,patch);
      currentAccount = Object.assign({},currentAccount,await safeSyncEmployeeTelegram(auth.currentUser.uid,currentAccount,{replaceDefaultPhoto:oldGender!==gender && currentAccount.telegramPhotoKind!=='custom',showError:true}));
      populateProfile(currentAccount);
      const newStatus = byId('hetk-profile-save-status');
      if(newStatus){
        newStatus.className='hetk-account-status success';
        newStatus.textContent=loginChanged ? 'Login va ma’lumotlar saqlandi. Keyingi kirishda yangi loginni ishlating.' : 'Ma’lumotlar saqlandi.';
      }
      const pwd=byId('hetk-login-current-password'); if(pwd) pwd.value='';
    }catch(e){
      const liveStatus=byId('hetk-profile-save-status') || status;
      const friendly=friendlyAuthError(e);
      liveStatus.className='hetk-account-status error'; liveStatus.textContent=friendly;
      if(loginChanged){
        if(e && ['auth/wrong-password','auth/invalid-credential','auth/invalid-login-credentials'].includes(e.code)) setLoginFieldError('password','Hozirgi parol noto‘g‘ri.');
        else if(String(friendly).toLowerCase().includes('login')) setLoginFieldError('login',friendly);
      }
    }finally{ setBusy(btn,false); }
  }

  function fileToCompressedBlob(file){
    return new Promise((resolve,reject) => {
      if(!file || !file.type.startsWith('image/')) return reject(new Error('Rasm faylini tanlang.'));
      if(file.size > 6 * 1024 * 1024) return reject(new Error('Rasm hajmi 6 MB dan katta bo‘lmasin.'));
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Rasmni o‘qib bo‘lmadi.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Rasm formati o‘qilmadi.'));
        img.onload = () => {
          const size = 320;
          const canvas = document.createElement('canvas');
          canvas.width=size;canvas.height=size;
          const ctx=canvas.getContext('2d');
          const scale=Math.max(size/img.width,size/img.height);
          const w=img.width*scale,h=img.height*scale;
          ctx.drawImage(img,(size-w)/2,(size-h)/2,w,h);
          canvas.toBlob(blob=>blob ? resolve(blob) : reject(new Error('Rasmni tayyorlab bo‘lmadi.')),'image/jpeg',0.82);
        };
        img.src=reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  async function handlePhotoUpload(event){
    if(!currentAccount || !auth.currentUser) return;
    const file = event.target.files && event.target.files[0];
    if(!file) return;
    const status = byId('hetk-profile-save-status');
    if(status){status.className='hetk-account-status';status.textContent='Rasm tayyorlanmoqda...';}
    try{
      const photoBlob = await fileToCompressedBlob(file);
      currentAccount.updatedAt=Date.now();
      currentAccount = Object.assign({},currentAccount,await syncEmployeeTelegram(auth.currentUser.uid,currentAccount,{photoBlob}));
      currentAccount.photoData=null;
      populateProfile(currentAccount);
      const newStatus=byId('hetk-profile-save-status');
      if(newStatus){newStatus.className='hetk-account-status success';newStatus.textContent='Profil rasmi saqlandi.';}
    }catch(e){
      if(status){status.className='hetk-account-status error';status.textContent=e.message || 'Rasm saqlanmadi.';}
    }finally{ event.target.value=''; }
  }

  async function changePassword(){
    if(!auth.currentUser || !currentAccount) return;
    const currentPassword=byId('hetk-current-password').value;
    const newPassword=byId('hetk-new-password').value;
    const newPassword2=byId('hetk-new-password2').value;
    const status=byId('hetk-password-status');
    const btn=byId('hetk-change-password');
    if(!currentPassword){status.className='hetk-account-status error';status.textContent='Avval hozirgi parolingizni kiriting.';return;}
    if(newPassword.length<6){status.className='hetk-account-status error';status.textContent='Yangi parol kamida 6 ta belgidan iborat bo‘lsin.';return;}
    if(newPassword!==newPassword2){status.className='hetk-account-status error';status.textContent='Yangi parollar bir xil emas.';return;}
    if(currentPassword===newPassword){status.className='hetk-account-status error';status.textContent='Yangi parol eski paroldan farq qilishi kerak.';return;}
    setBusy(btn,true,'Yangilanmoqda...');
    try{
      const credential=firebase.auth.EmailAuthProvider.credential(String(auth.currentUser.email || currentAccount.authEmail || loginToEmail(currentAccount.login)),currentPassword);
      await auth.currentUser.reauthenticateWithCredential(credential);
      await auth.currentUser.updatePassword(newPassword);
      byId('hetk-current-password').value='';
      byId('hetk-new-password').value='';
      byId('hetk-new-password2').value='';
      status.className='hetk-account-status success';status.textContent='Parol muvaffaqiyatli almashtirildi.';
    }catch(e){status.className='hetk-account-status error';status.textContent=friendlyAuthError(e);}
    finally{setBusy(btn,false);}
  }

  function escapeHtml(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  function escapeAttr(v){return escapeHtml(v);}

  async function buildEffectiveAccount(base){
    effectiveDelegation=activeDelegationForDelegate(base&&base.uid);
    if(effectiveDelegation&&!delegationActive(effectiveDelegation))effectiveDelegation=null;
    if(!effectiveDelegation) return base;
    const snap=await databaseRef.ref('users/'+effectiveDelegation.absentUid).once('value'),absent=snap.val();
    if(!absent||absent.active===false){effectiveDelegation=null;return base;}
    const identity={uid:base.uid,fullName:base.fullName,login:base.login,phone:base.phone,gender:base.gender,photoUrl:base.photoUrl,photoData:base.photoData,authEmail:base.authEmail,active:base.active};
    return Object.assign({},base,absent,identity,{actingForUid:effectiveDelegation.absentUid,actingForName:effectiveDelegation.absentName||absent.fullName,delegationId:effectiveDelegation.id,baseRole:base.role,baseRoleLabel:getRoleLabel(base),isTemporaryDelegate:true});
  }
  async function refreshEffectiveAccount(dispatchEvent){
    if(!baseCurrentAccount)return;
    currentAccount=await buildEffectiveAccount(baseCurrentAccount);
    window.HETKAuth.currentUser=currentAccount;
    window.HETKAuth.baseUser=baseCurrentAccount;
    window.HETKAuth.effectiveDelegation=effectiveDelegation;
    populateProfile(currentAccount);
    if(dispatchEvent)document.dispatchEvent(new CustomEvent('hetk-auth-user-updated',{detail:{user:currentAccount,baseUser:baseCurrentAccount,delegation:effectiveDelegation}}));
  }
  async function expandDelegatedRecipients(uids){
    const set=new Set((uids||[]).filter(Boolean));
    Object.keys(activeDelegationsCache).forEach(id=>{const row=activeDelegationsCache[id];if(delegationActive(row)&&set.has(row.absentUid))set.add(row.delegateUid);});
    return Array.from(set);
  }

  async function handleSignedIn(user){
    try{
      setOverlayVisible(false);
      setBootLoaderVisible(true,'Ilova yuklanmoqda...');
      currentAccount = await loadAccount(user);
      if(!currentAccount){
        await signOutWithPushCleanup({force:true});
        setBootLoaderVisible(false);
        setOverlayVisible(true);
        setMessage('error','Bu login uchun foydalanuvchi profili topilmadi. Administratorga murojaat qiling.');
        return;
      }
      currentAccount = await ensureLoginIndex(currentAccount, user);
      baseCurrentAccount=currentAccount;
      if(baseCurrentAccount.active === false){
        await signOutWithPushCleanup({force:true});
        setBootLoaderVisible(false);
        setOverlayVisible(true);
        setMessage('error','Bu foydalanuvchi bloklangan.');
        return;
      }
      currentAccount=await enforceTemporaryPassword(user,currentAccount);
      baseCurrentAccount=currentAccount;
      const delegationSnap=await databaseRef.ref('TemporaryDelegations').once('value');
      activeDelegationsCache=delegationSnap.val()||{};
      await refreshEffectiveAccount(false);
      if(currentUserLiveRef) currentUserLiveRef.off('value');
      if(currentDelegationsRef) currentDelegationsRef.off('value');
      currentUserLiveRef=databaseRef.ref('users/' + user.uid);
      currentUserLiveRef.on('value', async snap => {
        const live=snap.val();
        if(!live || live.active === false){
          if(auth.currentUser && auth.currentUser.uid === user.uid) await signOutWithPushCleanup({force:true});
          return;
        }
        baseCurrentAccount=Object.assign({uid:user.uid},live);
        await refreshEffectiveAccount(true);
      });
      currentDelegationsRef=databaseRef.ref('TemporaryDelegations');
      currentDelegationsRef.on('value',async snap=>{activeDelegationsCache=snap.val()||{};await refreshEffectiveAccount(true);});
      await startUserNotifications(user.uid);
      startNotificationSettings(user.uid);
      await databaseRef.ref('users/' + user.uid).update({lastLoginAt:Date.now()});
      if(!currentAccount.telegramEmployeeMessageId || currentAccount.photoData){
        currentAccount=Object.assign({},currentAccount,await safeSyncEmployeeTelegram(user.uid,currentAccount,{showError:false}));
      }
      populateProfile(currentAccount);
      window.HETKAuth.currentUser = currentAccount;
      setOverlayVisible(false);
      await startLoginTracking();
      document.dispatchEvent(new CustomEvent('hetk-auth-ready',{detail:{user:currentAccount}}));
      setTimeout(openPushDestination,0);
    }catch(e){
      if(e&&e.handled)return;
      setBootLoaderVisible(false);
      setOverlayVisible(true);
      setMessage('error','Foydalanuvchi ma’lumotlarini yuklab bo‘lmadi: ' + friendlyAuthError(e));
    }
  }

  async function init(){
    buildAuthUI();
    bindAuthUI();
    bindLoginAuditEvents();
    // Firebase saqlangan seansni tekshirguncha login oynasi ko‘rsatilmaydi.
    setOverlayVisible(false);
    setBootLoaderVisible(true,'Ilova yuklanmoqda...');

    if(typeof firebase === 'undefined' || !firebase.apps || !firebase.apps.length){
      setBootLoaderVisible(false);
      setOverlayVisible(true);
      setMessage('error','Firebase yuklanmadi. app.js ichidagi Firebase ulanishini tekshirish kerak.');
      return;
    }
    if(typeof firebase.auth !== 'function'){
      setBootLoaderVisible(false);
      setOverlayVisible(true);
      setMessage('error','Firebase Authentication moduli yuklanmadi.');
      return;
    }
    auth = firebase.auth();
    databaseRef = firebase.database();
    // Android va Windows ilovasida foydalanuvchi tizimdan chiqmaguncha
    // aynan kirgan profilining sessiyasini qurilmada saqlab qoladi.
    try{await auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);}catch(error){console.warn('Login holatini saqlash:',error);}
    await openPublicPermitFromUrl();
    await checkUsersExist();

    auth.onAuthStateChanged(async user => {
      clearMessage();
      if(user){
        if(creatingFirstAdmin) return;
        await handleSignedIn(user);
      }else{
        writeLocalPushSession(false,'').catch(()=>{});
        pushRegisteredUid='';pushCurrentToken='';
        endLoginTracking(false);
        if(usersTeamRef){usersTeamRef.off('value');usersTeamRef=null;}
        if(foldersTeamRef){foldersTeamRef.off('value');foldersTeamRef=null;}
        if(workZonesTeamRef){workZonesTeamRef.off('value');workZonesTeamRef=null;}
        if(delegationsTeamRef){delegationsTeamRef.off('value');delegationsTeamRef=null;}
        teamDataBoundUid='';teamUsersCache={};teamFoldersCache={};teamWorkZonesCache={};
        if(currentUserLiveRef){ currentUserLiveRef.off('value'); currentUserLiveRef=null; }
        if(currentDelegationsRef){currentDelegationsRef.off('value');currentDelegationsRef=null;}
        stopUserNotifications();
        stopUserMessages();
        stopNotificationSettings();
        if(loginHistoryTimer){clearInterval(loginHistoryTimer);loginHistoryTimer=null;}
        loginHistoryRows=[];loginHistoryLoadedAt=0;
        currentAccount=null;baseCurrentAccount=null;effectiveDelegation=null;activeDelegationsCache={};selectedMessageRecipientUid='';messageRecipientSearchText='';accessibleFolderCache=new WeakMap();clearTimeout(teamSearchTimer);teamSearchTimer=null;if(teamRenderFrame){if(typeof cancelAnimationFrame==='function')cancelAnimationFrame(teamRenderFrame);else clearTimeout(teamRenderFrame);}teamRenderFrame=0;teamDetailRefreshPending=false;teamCommunicationRefreshPending=false;
        window.HETKAuth.currentUser=null;
        window.HETKAuth.baseUser=null;window.HETKAuth.effectiveDelegation=null;
        document.dispatchEvent(new CustomEvent('hetk-auth-cleared'));
        setBootLoaderVisible(false);
        setOverlayVisible(!publicPermitMode);
        await checkUsersExist();
      }
    });
  }

  document.addEventListener('hetk-profile-tab-changed',event=>{
    if(!currentAccount || !event.detail || !event.detail.tab) return;
    loadProfilePane(event.detail.tab).catch(error=>console.error('Profil bo‘limi yuklanmadi:',error));
  });

  document.addEventListener('hetk-manual-data-refreshed',event=>{
    const detail=event&&event.detail||{};
    if(detail.users){
      teamUsersCache=detail.users;
      accessibleFolderCache=new WeakMap();
      if(selectedTeamUid&&!teamUsersCache[selectedTeamUid])selectedTeamUid=null;
      scheduleTeamUiRefresh(true,communicationTab==='chats');
    }
    if(detail.folders){
      teamFoldersCache=detail.folders;
      accessibleFolderCache=new WeakMap();
      scheduleTeamUiRefresh(true,communicationTab==='chats');
    }
  });

  window.HETKAuth = {
    currentUser:null,
    baseUser:null,
    effectiveDelegation:null,
    roles:ROLE_DEFS,
    isPermitExempt(role){return PERMIT_EXEMPT_ROLES.has(role);},
    additionalStaffRoles:addedStaffRoles.slice(),
    isBranchName,
    branchGroup(user){
      const key=branchService(user,true);
      return key?serviceGroup(key):'';
    },
    async getIdToken(forceRefresh){
      if(!auth || !auth.currentUser) throw new Error('AUTH_REQUIRED');
      return await auth.currentUser.getIdToken(!!forceRefresh);
    },
    getRoleLabel(role){return ROLE_DEFS[role] ? ROLE_DEFS[role].label : role;},
    getAccountRoleLabel(account){return getRoleLabel(account);},
    getWorkZones(){return teamWorkZonesCache;},
    canManageElementWorkZones(){return !!(this.currentUser && (this.currentUser.role==='super_admin' || TERRITORIAL_MANAGER_ROLES.has(this.currentUser.role)));},
    getSafetyGroup(account){return effectiveSafetyGroup(account||this.currentUser);},
    getPermitState(account){return permitState(account||this.currentUser);},
    canCreateRole(targetRole){
      const me=this.currentUser;
      return !!(me && (roleDef(me.role).createRoles || []).includes(targetRole));
    },
    hasPermission(permission){return hasPermission(permission,this.currentUser);},
    getAccessibleFolderIds(folderMap){return getAccessibleFolderIds(this.currentUser,folderMap || teamFoldersCache);},
    getVisibleFolderIds(folderMap){return getVisibleFolderIds(this.currentUser,folderMap || teamFoldersCache);},
    canAccessFolder(folderId,folderMap){return canAccessFolder(folderId,folderMap || teamFoldersCache,this.currentUser);},
    canSeeFolder(folderId,folderMap){return canSeeFolder(folderId,folderMap || teamFoldersCache,this.currentUser);},
    expandRecipientUids(uids){return expandDelegatedRecipients(uids);},
    normalizeLogin,
    loginToEmail
  };

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init);
  else init();
})();
