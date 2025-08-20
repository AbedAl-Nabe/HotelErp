const {
  createService,
  getServices,
  getServiceById,
  updateService,
  deleteService,
} = require("../models/serviceModel");
const { logActivity } = require("../services/activityLogService");

// Create Service
async function addService(req, res) {
  const { name, description, base_price } = req.body;
  try {
    const serviceId = await createService({ name, description, base_price });

    await logActivity({
      user_id: req.user.id,
      action: "create",
      description: `Created new service: 
        - Name: ${name}
        - Description: ${description || "N/A"}
        - Base Price: ${base_price}`,
      ip_address: req.ip,
    });

    res.status(201).json({ message: "Service created successfully", serviceId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// Get Services
async function viewServices(req, res) {
  try {
    const services = await getServices();
    res.json(services);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// Update Service
async function editService(req, res) {
  const { id } = req.params;
  const { name, description, base_price, is_active } = req.body;

  try {
    const oldService = await getServiceById(id);
    if (!oldService) return res.status(404).json({ error: "Service not found" });

    await updateService(id, { name, description, base_price, is_active });

    await logActivity({
      user_id: req.user.id,
      action: "update",
      description: `Updated service (ID: ${id}):
        - Old: [Name: ${oldService.name}, Desc: ${oldService.description}, Price: ${oldService.base_price}, Active: ${oldService.is_active}]
        - New: [Name: ${name}, Desc: ${description}, Price: ${base_price}, Active: ${is_active}]`,
      ip_address: req.ip,
    });

    res.json({ message: "Service updated successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// Delete Service
async function removeService(req, res) {
  const { id } = req.params;

  try {
    const oldService = await getServiceById(id);
    if (!oldService) return res.status(404).json({ error: "Service not found" });

    await deleteService(id);

    await logActivity({
      user_id: req.user.id,
      action: "delete",
      description: `Deleted service (ID: ${id}) → 
        - Name: ${oldService?.name}
        - Description: ${oldService?.description}
        - Base Price: ${oldService?.base_price}
        - Active: ${oldService?.is_active}`,
      ip_address: req.ip,
    });

    res.json({ message: "Service deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = {
  addService,
  viewServices,
  editService,
  removeService,
};
