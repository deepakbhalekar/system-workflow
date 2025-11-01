const mgnregaService = require('../services/mgnregaService');

async function getDistrictSnapshot(req, res) {
    const districtId = req.params.districtId;

    if (!districtId || isNaN(districtId)) {
        return res.status(400).json({ error: 'Invalid district ID' });
    }

    try {
        const performanceData = await mgnregaService.getLatestPerformance(districtId);
        
        if (!performanceData) {
            return res.status(404).json({ error: 'Data not found for this district.' });
        }

        // Send the pre-processed, easy-to-read data to the front-end
        res.json({
            status: 'success',
            districtName: performanceData.district_name_hi,
            metrics: {
                personDaysAchieved: performanceData.person_days_generated,
                targetMetPercent: performanceData.percent_target_met,
                timelinessPercent: performanceData.wage_timeliness_percent,
                wageMood: performanceData.wage_mood, // 'GOOD' or 'BAD'
                // ... other metrics
            }
        });

    } catch (error) {
        console.error('Error fetching district data:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
}

module.exports = {
    getDistrictSnapshot
};