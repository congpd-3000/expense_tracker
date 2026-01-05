import React, { useState } from 'react';
import useCategories from '../hooks/useCategories';
import {
  Container,
  Typography,
  Box,
  TextField,
  Button,
  List,
  ListItem,
  ListItemText,
  Chip,
  Paper,
  Alert,
  Stack,
  Divider,
  Card,
  CardContent,
} from '@mui/material';
import { Add as AddIcon, Category as CategoryIcon } from '@mui/icons-material';

// T065 & T066: Category management page with creation form
function CategoryManagement() {
  const { categories, loading, error, addCategory } = useCategories();
  const [newCategoryName, setNewCategoryName] = useState('');
  const [createError, setCreateError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newCategoryName.trim()) {
      setCreateError('Category name is required');
      return;
    }

    // Check for duplicate (case-insensitive)
    const duplicate = categories.find(
      (cat) => cat.name.toLowerCase() === newCategoryName.trim().toLowerCase()
    );
    
    if (duplicate) {
      setCreateError(`Category "${newCategoryName}" already exists`);
      return;
    }

    try {
      setIsSubmitting(true);
      setCreateError(null);
      await addCategory(newCategoryName.trim());
      setNewCategoryName('');
    } catch (err) {
      if (err instanceof Error) {
        setCreateError(err.message);
      } else {
        setCreateError('Failed to create category');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Container maxWidth="lg">
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
          <Typography>Loading categories...</Typography>
        </Box>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg">
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      </Container>
    );
  }

  // Separate predefined and custom categories
  const predefinedCategories = categories.filter((cat) => cat.isPredefined);
  const customCategories = categories.filter((cat) => !cat.isPredefined);

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom fontWeight="bold">
          Category Management
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Manage your transaction categories
        </Typography>
      </Box>

      {/* Create new category form */}
      <Paper elevation={3} sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom>
          Create New Category
        </Typography>
        <Box component="form" onSubmit={handleSubmit}>
          <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
            <TextField
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="Category name"
              inputProps={{ maxLength: 100 }}
              disabled={isSubmitting}
              fullWidth
              size="small"
            />
            <Button
              type="submit"
              variant="contained"
              disabled={isSubmitting}
              startIcon={<AddIcon />}
              sx={{ minWidth: 150 }}
            >
              {isSubmitting ? 'Creating...' : 'Create'}
            </Button>
          </Stack>
          {createError && (
            <Alert severity="error" sx={{ mt: 1 }}>
              {createError}
            </Alert>
          )}
        </Box>
      </Paper>

      {/* Predefined categories */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <CategoryIcon sx={{ mr: 1 }} color="primary" />
            <Typography variant="h6">
              Predefined Categories ({predefinedCategories.length})
            </Typography>
          </Box>
          <List>
            {predefinedCategories.map((category, index) => (
              <React.Fragment key={category.id}>
                <ListItem>
                  <ListItemText
                    primary={category.name}
                    secondary="System category"
                  />
                  <Chip label="System" size="small" color="primary" variant="outlined" />
                </ListItem>
                {index < predefinedCategories.length - 1 && <Divider />}
              </React.Fragment>
            ))}
          </List>
        </CardContent>
      </Card>

      {/* Custom categories */}
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <CategoryIcon sx={{ mr: 1 }} color="secondary" />
            <Typography variant="h6">
              Custom Categories ({customCategories.length})
            </Typography>
          </Box>
          {customCategories.length === 0 ? (
            <Box textAlign="center" py={3}>
              <Typography variant="body2" color="text.secondary">
                No custom categories yet. Create one above!
              </Typography>
            </Box>
          ) : (
            <List>
              {customCategories.map((category, index) => (
                <React.Fragment key={category.id}>
                  <ListItem>
                    <ListItemText
                      primary={category.name}
                      secondary="Custom category"
                    />
                    <Chip label="Custom" size="small" color="secondary" />
                  </ListItem>
                  {index < customCategories.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          )}
        </CardContent>
      </Card>
    </Container>
  );
}

export default CategoryManagement;
