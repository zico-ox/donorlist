const API_URL = 'https://script.google.com/macros/s/AKfycbwYrh0XOpKiolDZ0qW_WxDaRLIR6DjwdL07HVXffLQV_3BxamMCKDTRARQe_DY28Et7/exec';

export const getDonations = async () => {
  try {
    const response = await fetch(API_URL);
    const text = await response.text();
    
    try {
      const json = JSON.parse(text);
      return json;
    } catch (e) {
      console.error("Invalid JSON response from GET:", text);
      throw new Error("Server returned invalid JSON. Check Apps Script deployment.");
    }
  } catch (error) {
    console.error("getDonations error:", error);
    throw error;
  }
};

export const addDonation = async (donationData) => {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(donationData),
      redirect: 'follow'
    });

    const text = await response.text();
    
    try {
      const result = JSON.parse(text);
      if (result.status === 'error') {
        throw new Error(result.message || 'Unknown API Error');
      }
      return result;
    } catch (e) {
      // If JSON parse fails, it's likely an HTML error page from Google (e.g. script crash)
      console.error("Server response (not JSON):", text);
      throw new Error(`Submission failed. Server returned: ${text.substring(0, 150)}...`);
    }
  } catch (error) {
    console.error('Error in addDonation:', error);
    throw error;
  }
};