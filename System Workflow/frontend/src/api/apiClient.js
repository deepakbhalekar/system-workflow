// Install necessary package: npm install axios
import axios from 'axios';

// IMPORTANT: Replace this with the actual IP address or domain of your deployed Node.js server
const API_BASE_URL = 'http://YOUR_VPS_IP:3000/api/v1'; 

/**
 * Resolves a user's location to a District ID (Bonus Feature).
 */
export const resolveLocation = async (lat, lon) => {
    try {
        const response = await axios.get(`${API_BASE_URL}/district/locate`, {
            params: { lat, lon }
        });
        return response.data;
    } catch (error) {
        console.error("Error resolving location:", error);
        // Fallback option for manual selection
        return { error: true, message: "Location not found, please select district manually." };
    }
};

/**
 * Retrieves the latest performance snapshot for the DashboardScreen.
 */
export const getDistrictSnapshot = async (districtId) => {
    try {
        const response = await axios.get(`${API_BASE_URL}/district/${districtId}`);
        // Data is already pre-processed by the backend
        return response.data;
    } catch (error) {
        console.error(`Error fetching snapshot for district ${districtId}:`, error);
        throw new Error("Data retrieval failed. Please check your network.");
    }
};

/**
 * Retrieves historical performance data for the trend screen.
 * (Assumes backend has implementation for /district/:id/history)
 */
export const getHistoricalData = async (districtId) => {
    try {
        const response = await axios.get(`${API_BASE_URL}/district/${districtId}/history`);
        return response.data.history;
    } catch (error) {
        console.error(`Error fetching history for district ${districtId}:`, error);
        return [];
    }
};