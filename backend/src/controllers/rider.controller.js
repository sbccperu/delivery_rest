const apiClient = require('../config/api');

const getTenantHeader = (req) => {
  const tenantCode = req.headers['x-tenant-code'];
  return tenantCode ? { 'X-Tenant-Code': tenantCode } : {};
};

exports.getAllRiders = async (req, res) => {
  try {
    const onlyActive = req.query.onlyActive !== 'false'; // Default to true
    const response = await apiClient.get(`/riders?onlyActive=${onlyActive}`, {
      headers: getTenantHeader(req)
    });
    res.status(response.status).json(response.data);
  } catch (error) {
    res.status(error.response?.status || 500).json(error.response?.data || { success: false, message: 'Internal Server Error' });
  }
};

exports.createRider = async (req, res) => {
  try {
    const response = await apiClient.post('/riders', req.body, {
      headers: getTenantHeader(req)
    });
    
    // Emit real-time event to connected clients
    if (response.data && response.data.success) {
      req.io.emit('rider_created', response.data.data);
    }
    
    res.status(response.status).json(response.data);
  } catch (error) {
    res.status(error.response?.status || 500).json(error.response?.data || { success: false, message: 'Internal Server Error' });
  }
};

exports.updateRider = async (req, res) => {
  try {
    // We'll use PUT as per doc for the external API call
    const response = await apiClient.put(`/riders/${req.params.id}`, req.body, {
      headers: getTenantHeader(req)
    });
    
    // Emit real-time event
    if (response.data && response.data.success) {
      req.io.emit('rider_updated', response.data.data);
    }
    
    res.status(response.status).json(response.data);
  } catch (error) {
    res.status(error.response?.status || 500).json(error.response?.data || { success: false, message: 'Internal Server Error' });
  }
};

exports.getRiderById = async (req, res) => {
  try {
    const response = await apiClient.get(`/riders/${req.params.id}`, {
      headers: getTenantHeader(req)
    });
    res.status(response.status).json(response.data);
  } catch (error) {
    res.status(error.response?.status || 500).json(error.response?.data || { success: false, message: 'Internal Server Error' });
  }
};

exports.searchRiders = async (req, res) => {
  try {
    const term = req.query.term || '';
    const response = await apiClient.get(`/riders/search?term=${term}`, {
      headers: getTenantHeader(req)
    });
    res.status(response.status).json(response.data);
  } catch (error) {
    res.status(error.response?.status || 500).json(error.response?.data || { success: false, message: 'Internal Server Error' });
  }
};

exports.getByPhone = async (req, res) => {
  try {
    const phone = req.query.phone || '';
    const response = await apiClient.get(`/riders/by-phone?phone=${phone}`, {
      headers: getTenantHeader(req)
    });
    res.status(response.status).json(response.data);
  } catch (error) {
    res.status(error.response?.status || 500).json(error.response?.data || { success: false, message: 'Internal Server Error' });
  }
};

exports.getByPlate = async (req, res) => {
  try {
    const plate = req.query.plate || '';
    const response = await apiClient.get(`/riders/by-plate?plate=${plate}`, {
      headers: getTenantHeader(req)
    });
    res.status(response.status).json(response.data);
  } catch (error) {
    res.status(error.response?.status || 500).json(error.response?.data || { success: false, message: 'Internal Server Error' });
  }
};

exports.updateRiderStatus = async (req, res) => {
  try {
    const isActive = req.query.isActive === 'true';
    const headers = getTenantHeader(req);
    
    // 1. Fetch current rider
    const getResponse = await apiClient.get(`/riders/${req.params.id}`, { headers });
    if (!getResponse.data || !getResponse.data.success || !getResponse.data.data) {
      return res.status(404).json({ success: false, message: 'Motorizado no encontrado' });
    }
    
    const rider = getResponse.data.data;
    
    // 2. Toggle status
    rider.isActive = isActive;
    
    // 3. Save via PUT
    const response = await apiClient.put(`/riders/${req.params.id}`, rider, { headers });
    
    // Emit real-time event
    if (response.data && response.data.success) {
      req.io.emit('rider_status_changed', { id: req.params.id, isActive });
    }
    
    res.status(response.status).json(response.data);
  } catch (error) {
    res.status(error.response?.status || 500).json(error.response?.data || { success: false, message: 'Internal Server Error' });
  }
};
