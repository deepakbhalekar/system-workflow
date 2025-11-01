import React, { useState, useEffect } from 'react';
import MetricWidget from '../components/MetricWidget';
import { useLanguage } from '../constants/translations';
import { getDistrictSnapshot } from '../api/apiClient';

function DashboardScreen({ districtId }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const lang = useLanguage('hi'); 

  useEffect(() => {
    // Only fetch data if we have a valid district ID
    if (!districtId) {
        setError("District not selected.");
        setLoading(false);
        return;
    }

    const fetchData = async () => {
      try {
        const response = await getDistrictSnapshot(districtId);
        setData(response.metrics);
      } catch (err) {
        setError(lang('Data fetch failed')); 
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [districtId, lang]);

  if (loading) {
    return <div className="app-container" style={{ textAlign: 'center' }}>{lang('Loading')}...</div>;
  }
  if (error) {
    return <div className="app-container" style={{ color: 'red' }}>{error}</div>;
  }
  if (!data) return null;

  // Logic to map backend data to frontend colors and icons
  const getTargetColor = (percent) => {
    if (percent >= 80) return 'color-good';
    if (percent >= 50) return 'color-average';
    return 'color-poor';
  };
  
  const { targetMetPercent, timelinessPercent, personDaysAchieved, wageMood } = data;

  return (
    <div className="app-container">
      <h2>{lang('CURRENT_STATUS')} - {data.districtName}</h2>

      {/* 1. Target Met % Widget (Barometer) */}
      <MetricWidget 
        title={lang('TARGET_MET')} 
        value={targetMetPercent} 
        unit="%"
        colorClass={getTargetColor(targetMetPercent)}
        audioKey="target_met"
      />

      {/* 2. Payment Timeliness % Widget (The Clock Check) */}
      <MetricWidget 
        title={lang('WAGE_TIMELINESS')} 
        value={timelinessPercent} 
        unit="%"
        colorClass={getTargetColor(timelinessPercent)} 
        audioKey="timeliness"
      />

      {/* 3. Average Wage Status Widget (The Mood Icon) */}
      <MetricWidget 
        title={wageMood === 'GOOD' ? lang('WAGE_MOOD_GOOD') : lang('WAGE_MOOD_BAD')}
        value={""} 
        moodIcon={wageMood}
        colorClass={wageMood === 'GOOD' ? 'color-good' : 'color-poor'}
        audioKey="wage_status"
      />
      
      {/* 4. Person-Days Widget (Raw Count) */}
      <MetricWidget 
        title={lang('DAYS_ACHIEVED')} 
        value={personDaysAchieved.toLocaleString('hi-IN')} 
        unit=""
        colorClass={'color-average'} // Neutral color for raw count
        audioKey="person_days"
      />
    </div>
  );
}

export default DashboardScreen;