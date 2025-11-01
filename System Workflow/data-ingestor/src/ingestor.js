// Install necessary packages: npm install axios pg
const axios = require('axios');
const { Client } = require('pg');

// 1. CONFIGURATION (Replace with your details)
const EXTERNAL_API_BASE = 'https://api.data.gov.in/resource/'; // Example Base URL
const EXTERNAL_API_KEY = 'YOUR_API_KEY_HERE'; 
const TARGET_RESOURCE_ID = '3c85f275-0bd2-4d15-8e84-c3b36023c7bb'; // Example resource ID
const STATE_FILTER = 'Uttar Pradesh'; // Filter for our selected state

// Database connection details
const dbConfig = {
    user: 'mgnrega_user',
    host: 'localhost',
    database: 'mgnrega_db',
    password: 'secure_password',
    port: 5432,
};

// 2. DATABASE CLIENT
const client = new Client(dbConfig);

// 3. CORE INGESTION LOGIC
async function ingestData() {
    await client.connect();
    console.log('Database connection established.');

    try {
        const currentMonthYear = new Date().toISOString().substring(0, 7) + '-01'; // YYYY-MM-01

        // Step A: Fetch Raw Data from the external API
        console.log(`Fetching data for ${STATE_FILTER} from external API...`);
        const apiURL = `${EXTERNAL_API_BASE}${TARGET_RESOURCE_ID}?api-key=${EXTERNAL_API_KEY}&format=json&filters[state_name]=${STATE_FILTER}&limit=100`;
        
        // NOTE: In a real app, you would need to loop through pages if limit is hit.
        const response = await axios.get(apiURL);
        const rawData = response.data.records;

        for (const record of rawData) {
            // Step B: Data Transformation and KPI Calculation
            
            // Assume the following fields exist in the raw data (Names will vary)
            const districtNameEn = record.district_name_en;
            const rawDaysGenerated = parseInt(record.person_days_generated || '0');
            const rawTargetPercent = parseFloat(record.target_achieved || '0');
            const rawTimeliness = parseFloat(record.payment_timeliness_percent || '0');
            const rawAvgWage = parseFloat(record.average_wage || '0');
            const rawStateAvgWage = 315.00; // Hardcode a constant state minimum wage for comparison

            if (!districtNameEn) continue;

            // Step C: Get internal district_id
            const districtRes = await client.query(
                `SELECT district_id FROM districts WHERE district_name_en = $1`,
                [districtNameEn]
            );
            
            if (districtRes.rows.length === 0) {
                console.warn(`District not found in DB: ${districtNameEn}. Skipping.`);
                continue;
            }
            const districtId = districtRes.rows[0].district_id;

            // Step D: Upsert (Insert or Update) the data
            const upsertQuery = `
                INSERT INTO mgnrega_performance (district_id, month_year, person_days_generated, percent_target_met, wage_timeliness_percent, avg_wage_paid, avg_state_wage)
                VALUES ($1, $2, $3, $4, $5, $6, $7)
                ON CONFLICT (district_id, month_year)
                DO UPDATE SET
                    person_days_generated = EXCLUDED.person_days_generated,
                    percent_target_met = EXCLUDED.percent_target_met,
                    wage_timeliness_percent = EXCLUDED.wage_timeliness_percent,
                    avg_wage_paid = EXCLUDED.avg_wage_paid,
                    ingestion_date = NOW();
            `;

            await client.query(upsertQuery, [
                districtId,
                currentMonthYear,
                rawDaysGenerated,
                rawTargetPercent,
                rawTimeliness,
                rawAvgWage,
                rawStateAvgWage,
            ]);
        }

        console.log('Data ingestion complete and saved successfully.');

    } catch (error) {
        console.error('Data Ingestion Failed:', error.message);
    } finally {
        await client.end();
    }
}

ingestData();