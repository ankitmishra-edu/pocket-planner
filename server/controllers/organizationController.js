import Organization from '../models/Organization.js';
import User from '../models/User.js';
import { Role } from '../constants/roles.js';
import mongoose from 'mongoose';

/**
 * Get all organizations (for SuperAdmin)
 */
export const getAllOrganizations = async (req, res) => {
  try {
    const organizations = await Organization.find();
    res.status(200).json(organizations);
  } catch (error) {
    console.error('Error fetching organizations:', error);
    res.status(500).json({ message: 'Failed to fetch organizations' });
  }
};

/**
 * Get organization by ID
 */
export const getOrganizationById = async (req, res) => {
  try {
    const { organizationId } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(organizationId)) {
      return res.status(400).json({ message: 'Invalid organization ID format' });
    }
    
    const organization = await Organization.findById(organizationId);
    
    if (!organization) {
      return res.status(404).json({ message: 'Organization not found' });
    }
    
    // For non-SuperAdmins, verify they belong to this organization
    if (req.user.role !== Role.SuperAdmin && 
        req.user.organizationId.toString() !== organizationId) {
      return res.status(403).json({ message: 'Access denied to this organization' });
    }
    
    res.status(200).json(organization);
  } catch (error) {
    console.error('Error fetching organization:', error);
    res.status(500).json({ message: 'Failed to fetch organization' });
  }
};

/**
 * Update organization
 */
export const updateOrganization = async (req, res) => {
  try {
    const { organizationId } = req.params;
    const { name, address, phone, website, description } = req.body;
    
    if (!mongoose.Types.ObjectId.isValid(organizationId)) {
      return res.status(400).json({ message: 'Invalid organization ID format' });
    }
    
    // Verify organization exists
    const organization = await Organization.findById(organizationId);
    if (!organization) {
      return res.status(404).json({ message: 'Organization not found' });
    }
    
    // For non-SuperAdmins, verify they belong to this organization and are Admins
    if (req.user.role !== Role.SuperAdmin) {
      if (req.user.organizationId.toString() !== organizationId || 
          req.user.role !== Role.Admin) {
        return res.status(403).json({ message: 'You do not have permission to update this organization' });
      }
    }
    
    // Update organization fields
    if (name) organization.name = name;
    if (address) organization.address = address;
    if (phone) organization.phone = phone;
    if (website) organization.website = website;
    if (description) organization.description = description;
    
    await organization.save();
    
    res.status(200).json({
      message: 'Organization updated successfully',
      organization
    });
  } catch (error) {
    console.error('Error updating organization:', error);
    res.status(500).json({ message: 'Failed to update organization' });
  }
};

/**
 * Delete organization (SuperAdmin only)
 */
export const deleteOrganization = async (req, res) => {
  try {
    const { organizationId } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(organizationId)) {
      return res.status(400).json({ message: 'Invalid organization ID format' });
    }
    
    // SuperAdmin only
    if (req.user.role !== Role.SuperAdmin) {
      return res.status(403).json({ message: 'Only SuperAdmins can delete organizations' });
    }
    
    // Check if users exist in this organization
    const usersInOrg = await User.countDocuments({ organizationId });
    if (usersInOrg > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete organization with active users',
        count: usersInOrg
      });
    }
    
    const deletedOrg = await Organization.findByIdAndDelete(organizationId);
    if (!deletedOrg) {
      return res.status(404).json({ message: 'Organization not found' });
    }
    
    res.status(200).json({
      message: 'Organization deleted successfully',
      organization: deletedOrg
    });
  } catch (error) {
    console.error('Error deleting organization:', error);
    res.status(500).json({ message: 'Failed to delete organization' });
  }
};
