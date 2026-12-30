const db = require("../config/db");
const cloudinary = require("../config/cloudinary");

const uploadToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "HireNest/profile-images",
        resource_type: "image",
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      },
    );

    stream.end(fileBuffer);
  });
};

const uploadProfileImage = async (req, res) => {
  let uploadedImage;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an image",
      });
    }

    const { id, role } = req.user;

    const table =
      role === "applicant"
        ? "applicant_profiles"
        : role === "recruiter"
          ? "recruiter_profiles"
          : null;

    if (!table) {
      return res.status(403).json({
        success: false,
        message: "Invalid user role",
      });
    }

    // Upload the new image first.
    uploadedImage = await uploadToCloudinary(req.file.buffer);

    const client = await db.connect();
    let oldPublicId;

    try {
      await client.query("BEGIN");

      const existing = await client.query(
        `SELECT profile_image_public_id
         FROM ${table}
         WHERE user_id = $1
         FOR UPDATE`,
        [id],
      );

      oldPublicId = existing.rows[0]?.profile_image_public_id;

      await client.query(
        `INSERT INTO ${table}
          (user_id, profile_image, profile_image_public_id)
         VALUES ($1, $2, $3)
         ON CONFLICT (user_id)
         DO UPDATE SET
           profile_image = EXCLUDED.profile_image,
           profile_image_public_id = EXCLUDED.profile_image_public_id,
           updated_at = CURRENT_TIMESTAMP`,
        [id, uploadedImage.secure_url, uploadedImage.public_id],
      );

      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }

    // Delete the previous image only after the database update succeeds.
    if (oldPublicId) {
      try {
        await cloudinary.uploader.destroy(oldPublicId);
      } catch (deleteError) {
        console.error("Old image deletion failed:", deleteError);
      }
    }

    return res.status(200).json({
      success: true,
      message: "Profile image uploaded successfully",
      image: uploadedImage.secure_url,
    });
  } catch (error) {
    // Clean up the newly uploaded image if the database operation fails.
    if (uploadedImage?.public_id) {
      try {
        await cloudinary.uploader.destroy(uploadedImage.public_id);
      } catch (deleteError) {
        console.error("New image cleanup failed:", deleteError);
      }
    }

    console.error("Profile image upload error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to upload profile image",
    });
  }
};

module.exports = { uploadProfileImage };
