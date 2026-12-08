// Indicative figures for the cost calculator — illustrative only, refresh with real quotes before launch.
// home: typical self-pay prices by country (USD). cn: indicative all-in hospital price in China (USD).
export const COSTS = {
  procs: [
    { id: 'checkup', name: 'Executive Health Checkup', cn: 1800, days: 3, home: { US: 6500, UK: 4200, AU: 4800, AE: 3600 } },
    { id: 'implant', name: 'Dental implant (single, with crown)', cn: 1500, days: 7, home: { US: 5200, UK: 3600, AU: 5000, AE: 3200 } },
    { id: 'veneers', name: 'Porcelain veneers (8 teeth)', cn: 3600, days: 8, home: { US: 14000, UK: 8800, AU: 12000, AE: 8000 } },
    { id: 'smile', name: 'SMILE vision correction (both eyes)', cn: 2800, days: 4, home: { US: 5600, UK: 5200, AU: 6000, AE: 4400 } },
    { id: 'cataract', name: 'Cataract surgery with premium lens (one eye)', cn: 3500, days: 3, home: { US: 7000, UK: 5000, AU: 6200, AE: 4800 } },
    { id: 'knee', name: 'Total knee replacement', cn: 11000, days: 20, home: { US: 38000, UK: 17000, AU: 26000, AE: 20000 } },
    { id: 'hip', name: 'Total hip replacement', cn: 12000, days: 20, home: { US: 40000, UK: 16000, AU: 27000, AE: 21000 } },
    { id: 'spine', name: 'Spine surgery (microdiscectomy)', cn: 8000, days: 9, home: { US: 30000, UK: 12000, AU: 20000, AE: 15000 } },
    { id: 'stent', name: 'Coronary stenting', cn: 9000, days: 4, home: { US: 32000, UK: 14000, AU: 22000, AE: 16000 } },
    { id: 'valve', name: 'Heart valve repair', cn: 28000, days: 12, home: { US: 120000, UK: 45000, AU: 70000, AE: 55000 } },
    { id: 'proton', name: 'Proton therapy (full course)', cn: 38000, days: 42, home: { US: 120000, UK: 90000, AU: 100000, AE: 95000 } },
  ],
  // indicative return economy fare to Shanghai, per traveller
  travel: { US: 1400, UK: 1100, AU: 1200, AE: 900 },
  // hotel near hospital, per night
  hotel: 120,
};
