const UserAction = require("../models/userActionModel");

// Predefined pages and their possible actions
const pageActions = [
  { page: "Activity Logs", actions: ["view"] },
  { page: "Auth", actions: ["add", "view", "update"] },
  { page: "Charges", actions: ["view", "add", "update", "delete"] },
  { page: "Guests", actions: ["view", "add", "update", "delete"] },
  { page: "Payments", actions: ["view", "add", "delete"] },
  { page: "Reservations", actions: ["view", "add", "update", "delete"] },
  { page: "Rooms", actions: ["view", "add", "update", "delete"] },
  { page: "Services", actions: ["view", "add", "update", "delete"] },
  { page: "Users", actions: ["view", "update", "delete"] },
];

// --- CRUD functions ---

// View all user actions
const viewUserActions = async (req, res) => {
  try {
    const [actions] = await UserAction.getAll();
    res.json(actions);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch user actions" });
  }
};

// Get actions for a specific user
const getUserActions = async (req, res) => {
  try {
    const user_id = req.params.user_id;
    const [actions] = await UserAction.getUserActions(user_id);
    res.json(actions);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch user actions" });
  }
};

// Add a user action (prevent duplicates)
const addUserAction = async (req, res) => {
  try {
    const { user_id, page, action } = req.body;

    const [existing] = await UserAction.exists({ user_id, page, action });
    if (existing.length > 0) {
      return res.status(400).json({ error: "User already has this action" });
    }

    const result = await UserAction.create({ user_id, page, action });
    res.status(201).json({ message: "User action added", id: result[0].insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add user action" });
  }
};

// Delete a user action
const deleteUserAction = async (req, res) => {
  try {
    await UserAction.remove(req.params.id);
    res.json({ message: "User action deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete user action" });
  }
};

// Delete all actions for a user
const deleteAllUserActions = async (req, res) => {
  try {
    const user_id = req.params.user_id;
    await UserAction.removeAllForUser(user_id);
    res.json({ message: "All actions for user deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete user actions" });
  }
};

// Get all pages and possible actions (frontend reference)
const getPageActions = (req, res) => res.json(pageActions);
const getAvailableActionsForUser = async (req, res) => {
  try {
    const user_id = req.params.user_id;

    // Get all possible actions
    const allActions = pageActions.flatMap(page => 
      page.actions.map(action => ({ page: page.page, action }))
    );

    // Get actions the user already has
    const [userActions] = await UserAction.getUserActions(user_id);
    const userSet = new Set(userActions.map(ua => `${ua.page}:${ua.action}`));

    // Filter out actions the user already has
    const availableActions = allActions.filter(a => !userSet.has(`${a.page}:${a.action}`));

    res.json(availableActions);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch available actions" });
  }
};

module.exports = {
  viewUserActions,
  getUserActions,
  addUserAction,
  deleteUserAction,
  deleteAllUserActions,
  getPageActions,
 getAvailableActionsForUser
};
