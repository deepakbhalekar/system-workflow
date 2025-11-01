// Install necessary package: npm install pg
const { Pool } = require('pg');

const pool = new Pool({
    // ... DB Configuration (Same as ingestor, but using Pool for connections)
});

/**
 * Retrieves the latest performance snapshot for a specific district.
 */
async function getLatestPerformance(districtId) {
    const query = `
        SELECT
            p.person_days_generated,
            p.percent_target_met,
            p.wage_timeliness_percent,
            p.avg_wage_paid,
            p.avg_state_wage,
            d.district_name_hi,
            d.district_name_en,
            p.month_year
        FROM mgnrega_performance p
        JOIN districts d ON p.district_id = d.district_id
        WHERE p.district_id = $1
        ORDER BY p.month_year DESC
        LIMIT 1;
    `;
    const result = await pool.query(query, [districtId]);
    
    // Transform data for the low-literacy UI (e.g., add the "Mood Icon" status)
    const data = result.rows[0];
    if (data) {
        data.wage_mood = (data.avg_wage_paid >= data.avg_state_wage) ? 'GOOD' : 'BAD';
    }

    return data;
}

// NOTE: You would add other functions here for trends, comparison, and geo-lookup.

module.exports = {
    getLatestPerformance,
    // ... other functions
};