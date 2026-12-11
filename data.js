'use strict';
// FAIL DATA PORTAL SRK. Ubah fail ini sahaja untuk jadual suku baharu.
// Semua tarikh dalam format YYYY-MM-DD; tarikh mula dan tamat termasuk dalam jadual.
// Kod staf mesti sepadan dengan STAFF. Jangan ulang tarikh dalam dua julat.
// Jika staf tidak lagi bertugas, tambah active:false (rekod lama masih boleh dipaparkan).
const STAFF={
  haqim:{phone:'012-5227730',name:'En. Haqim',bg:'#f4d9ef',fg:'#783364'},
  rosliza:{phone:'016-6517137',name:'Pn. Rosliza',bg:'#d8effa',fg:'#205c7a'},
  ahmad:{phone:'019-3910113',name:'Tn. Ahmad',bg:'#e6f2b4',fg:'#496316'},
  aziera:{phone:'011-51149184',name:'Cik Aziera',bg:'#f9e1d4',fg:'#8a4b31'},
  areena:{phone:'018-7769864',name:'Cik Areena',bg:'#d5efdc',fg:'#25613e'}
};

// S1 = Jan–Mac, S2 = Apr–Jun, S3 = Jul–Sep, S4 = Okt–Dis.
// Tambah objek suku baharu dengan menyalin struktur di bawah.
const QUARTERS = {
  '2026-Q3': {
    issued: '2026-09-21',
    defaultActivity: 'Sesi kuliah',
    duties: [
      ['2026-09-25','2026-09-30','haqim']
    ],
    activities: [
      ['2026-09-25','2026-09-26','Pendaftaran pelajar lama']
    ],
    holidays: []
  },
  '2026-Q4': {
    issued: '2026-09-21',
    defaultActivity: 'Sesi kuliah',
    duties: [
      ['2026-10-01','2026-10-01','haqim'],
      ['2026-10-02','2026-10-08','rosliza'],
      ['2026-10-09','2026-10-15','ahmad'],
      ['2026-10-16','2026-10-22','aziera'],
      ['2026-10-23','2026-10-29','areena'],
      ['2026-10-30','2026-11-05','haqim'],
      ['2026-11-06','2026-11-12','rosliza'],
      ['2026-11-13','2026-11-19','ahmad'],
      ['2026-11-20','2026-11-26','aziera'],
      ['2026-11-27','2026-12-03','areena'],
      ['2026-12-04','2026-12-10','haqim'],
      ['2026-12-11','2026-12-17','rosliza'],
      ['2026-12-18','2026-12-24','ahmad'],
      ['2026-12-25','2026-12-31','aziera']
    ],
    activities: [
      ['2026-11-08','2026-11-08','Deepavali'],
      ['2026-12-21','2026-12-27','Mid-term break']
    ],
    holidays: ['2026-11-08']
  },
  // TEMPLAT: buang tanda komen dan isi selepas jadual baharu disahkan.
  // '2027-Q1': {
  //   issued: '',
  //   defaultActivity: 'Sesi kuliah',
  //   duties: [ ],
  //   activities: [ ],
  //   holidays: [ ]
  // },
};

// Direktori awam. Nombor telefon SRK diambil terus daripada STAFF di atas.
const DIRECTORY_GROUPS=[['srk','Staf Residen Kolej (SRK)'],['srnr','Staf Residen Non-Resident (SRNR)'],['pjp','Pegawai-pegawai penting'],['emergency','Talian penting']];
const CONTACTS=[
 ...Object.values(STAFF).filter(s=>s.active!==false).map(s=>({...s,category:'srk',phones:[s.phone]})),
 {category:'srnr',name:'En. Hamidi',phones:['019-5105639']},
 {category:'srnr',name:'En. Taufiq',phones:['017-2320526']},
 {category:'srnr',name:'En. Shakirin',phones:['017-5960080']},
 {category:'srnr',name:'Pn. Qatrunnisa',phones:['014-9401399']},
 {category:'pjp',name:'En. Zaipun',role:'Pemandu Ambulans',phones:['010-5600439']},
 {category:'pjp',name:'En. Amzar',role:'Penjaga Jentera Elektrik',phones:['014-2513094']},
 {category:'pjp',name:'En. Azmuddin',role:'Pembantu Kemahiran Kanan',phones:['019-5534373']},
 {category:'pjp',name:'Ustaz Syamsul',role:'Pegawai Agama',phones:['013-3763089']},
 {category:'emergency',name:'Pos Polis Bantuan',phones:['04-4562200','04-4562201']},
 {category:'emergency',name:'Ambulans',phones:['04-4562307','04-4562308']}
];
