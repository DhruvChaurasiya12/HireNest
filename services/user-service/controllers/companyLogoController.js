const db = require("../config/db");
const cloudinary = require("../config/cloudinary");

const uploadCompanyLogo = async (req, res) => {
  let uploadedLogo;
  const client = await db.connect();

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a logo",
      });
    }

    const recruiterId = req.user.id;
    const { companyId } = req.params;

    // Confirm ownership before uploading.
    const existing = await client.query(
      `SELECT logo_public_id
       FROM companies
       WHERE id = $1 AND recruiter_id = $2`,
      [companyId, recruiterId],
    );

    if (existing.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Company not found",
      });
    }

    const oldPublicId = existing.rows[0].logo_public_id;

    uploadedLogo = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "HireNest/company-logos",
          resource_type: "image",
        },
        (error, result) => {
          if (error) return reject(error);
          resolve(result);
        },
      );

      stream.end(req.file.buffer);
    });

    await client.query("BEGIN");

    const result = await client.query(
      `UPDATE companies
       SET logo = $1,
           logo_public_id = $2,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $3 AND recruiter_id = $4
       RETURNING id, name, logo`,
      [uploadedLogo.secure_url, uploadedLogo.public_id, companyId, recruiterId],
    );

    if (result.rowCount === 0) {
      throw new Error("Company not found or access denied");
    }

    await client.query("COMMIT");

    if (oldPublicId) {
      try {
        await cloudinary.uploader.destroy(oldPublicId);
      } catch (error) {
        console.error("Old company logo deletion failed:", error);
      }
    }

    return res.status(200).json({
      success: true,
      message: "Company logo uploaded successfully",
      company: result.rows[0],
    });
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});

    if (uploadedLogo?.public_id) {
      await cloudinary.uploader.destroy(uploadedLogo.public_id).catch(() => {});
    }

    console.error("Company logo upload error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to upload company logo",
    });
  } finally {
    client.release();
  }
};

module.exports = { uploadCompanyLogo };
