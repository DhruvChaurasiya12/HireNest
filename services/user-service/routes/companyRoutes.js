const express = require("express");
const router = express.Router();

const {
  addCompany,
  getCompanies,
  updateCompany,
  deleteCompany,
} = require("../controllers/companyController");

const {
  uploadCompanyLogo,
} = require("../controllers/companyLogoController");

const {
  authMiddleware,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const upload = require("../middleware/uploadMiddleware");

router.use(authMiddleware, authorizeRoles("recruiter"));

// Company CRUD
router.post("/", addCompany);
router.get("/", getCompanies);
router.put("/:companyId", updateCompany);
router.delete("/:companyId", deleteCompany);

// Company logo upload
router.post(
  "/:companyId/logo",
  upload.single("image"),
  uploadCompanyLogo
);

module.exports = router;