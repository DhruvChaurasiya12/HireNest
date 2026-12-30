const db = require("../config/db");
const cloudinary = require("../config/cloudinary");

// Add a company
const addCompany = async (req, res) => {
  const client = await db.connect();

  try {
    const recruiterId = req.user.id;
    const { name, description, website } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Company name is required",
      });
    }

    await client.query("BEGIN");

    // Lock the recruiter row to prevent concurrent requests
    // from exceeding the three-company limit.
    const recruiter = await client.query(
      `SELECT id FROM users WHERE id = $1 AND role = 'recruiter' FOR UPDATE`,
      [recruiterId],
    );

    if (recruiter.rowCount === 0) {
      await client.query("ROLLBACK");

      return res.status(403).json({
        success: false,
        message: "Recruiter account not found",
      });
    }

    const countResult = await client.query(
      `SELECT COUNT(*)::int AS count
       FROM companies
       WHERE recruiter_id = $1`,
      [recruiterId],
    );

    if (countResult.rows[0].count >= 3) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        success: false,
        message: "You can add a maximum of 3 companies",
      });
    }

    const result = await client.query(
      `INSERT INTO companies (recruiter_id, name, description, website)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [recruiterId, name.trim(), description || null, website || null],
    );

    await client.query("COMMIT");

    return res.status(201).json({
      success: true,
      message: "Company added successfully",
      company: result.rows[0],
    });
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    console.error("Add company error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to add company",
    });
  } finally {
    client.release();
  }
};

// Get recruiter's companies
const getCompanies = async (req, res) => {
  try {
    const recruiterId = req.user.id;

    const result = await db.query(
      `SELECT *
       FROM companies
       WHERE recruiter_id = $1
       ORDER BY created_at DESC`,
      [recruiterId],
    );

    return res.status(200).json({
      success: true,
      count: result.rowCount,
      companies: result.rows,
    });
  } catch (error) {
    console.error("Get companies error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch companies",
    });
  }
};

// Update company details
const updateCompany = async (req, res) => {
  try {
    const recruiterId = req.user.id;
    const { companyId } = req.params;
    const { name, description, website } = req.body;

    if (name !== undefined && !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Company name cannot be empty",
      });
    }

    const result = await db.query(
      `UPDATE companies
       SET name = COALESCE($1, name),
           description = COALESCE($2, description),
           website = COALESCE($3, website),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4 AND recruiter_id = $5
       RETURNING *`,
      [
        name === undefined ? null : name.trim(),
        description ?? null,
        website ?? null,
        companyId,
        recruiterId,
      ],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Company not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Company updated successfully",
      company: result.rows[0],
    });
  } catch (error) {
    console.error("Update company error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update company",
    });
  }
};

// Delete company and all its jobs
const deleteCompany = async (req, res) => {
  const client = await db.connect();
  let logoPublicId;

  try {
    const recruiterId = req.user.id;
    const { companyId } = req.params;

    await client.query("BEGIN");

    // Verify ownership and get company logo
    const company = await client.query(
      `SELECT id, name, logo_public_id
       FROM companies
       WHERE id = $1 AND recruiter_id = $2
       FOR UPDATE`,
      [companyId, recruiterId]
    );

    if (company.rowCount === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "Company not found",
      });
    }

    logoPublicId = company.rows[0].logo_public_id;

    // Delete company.
    // Its jobs will be deleted automatically if the jobs FK
    // references companies with ON DELETE CASCADE.
    await client.query(
      `DELETE FROM companies
       WHERE id = $1 AND recruiter_id = $2`,
      [companyId, recruiterId]
    );

    await client.query("COMMIT");

    // Delete company logo from Cloudinary
    if (logoPublicId) {
      try {
        await cloudinary.uploader.destroy(logoPublicId, {
          resource_type: "image",
        });
      } catch (error) {
        console.error("Company logo deletion failed:", error);
      }
    }

    return res.status(200).json({
      success: true,
      message: "Company and all its jobs deleted successfully",
    });
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});

    console.error("Delete company error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete company",
    });
  } finally {
    client.release();
  }
};

module.exports = {
  addCompany,
  getCompanies,
  updateCompany,
  deleteCompany,
};
