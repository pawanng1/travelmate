import { Hono } from 'npm:hono';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import { createClient } from 'jsr:@supabase/supabase-js@2';
import * as kv from './kv_store.tsx';

const app = new Hono();

// Middleware
app.use('*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
}));

app.use('*', logger(console.log));

// Create Supabase client (service role for admin operations)
const supabaseAdmin = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

// Auth Routes
app.post('/make-server-1123061f/auth/signup', async (c) => {
  try {
    const { email, password, name } = await c.req.json();

    if (!email || !password) {
      return c.json({ error: 'Email and password are required' }, 400);
    }

    // Create user with admin client
    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      user_metadata: { name },
      // Automatically confirm the user's email since an email server hasn't been configured
      email_confirm: true,
    });

    if (error) {
      console.error('Error creating user:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ data });
  } catch (error) {
    console.error('Sign up error:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Get user profile
app.get('/make-server-1123061f/auth/profile', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      return c.json({ error: 'No authorization token' }, 401);
    }

    const { data: { user }, error } = await supabaseAdmin.auth.getUser(accessToken);

    if (error || !user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    return c.json({ user });
  } catch (error) {
    console.error('Profile error:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Helper function to verify user authorization
async function getAuthorizedUser(c: any) {
  const accessToken = c.req.header('Authorization')?.split(' ')[1];
  
  if (!accessToken) {
    return { error: 'No authorization token', status: 401 };
  }

  const { data: { user }, error } = await supabaseAdmin.auth.getUser(accessToken);

  if (error || !user) {
    return { error: 'Unauthorized', status: 401 };
  }

  return { user };
}

// Trip Routes

// Create a new trip
app.post('/make-server-1123061f/trips', async (c) => {
  try {
    const authResult = await getAuthorizedUser(c);
    if (authResult.error) {
      return c.json({ error: authResult.error }, authResult.status);
    }
    const userId = authResult.user.id;

    const tripData = await c.req.json();
    const { title, destination, startDate, endDate, budget, travelers, description, itinerary, status = 'upcoming' } = tripData;

    if (!title || !destination || !startDate || !endDate) {
      return c.json({ error: 'Missing required fields' }, 400);
    }

    // Generate unique trip ID
    const tripId = crypto.randomUUID();
    const trip = {
      id: tripId,
      userId,
      title,
      destination,
      startDate,
      endDate,
      budget,
      travelers,
      description,
      itinerary: itinerary || [],
      status,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Save trip to KV store
    await kv.set(`trip:${userId}:${tripId}`, trip);
    
    console.log(`Trip created successfully: ${tripId} for user: ${userId}`);
    return c.json({ trip });
  } catch (error) {
    console.error('Error creating trip:', error);
    return c.json({ error: 'Internal server error while creating trip' }, 500);
  }
});

// Get all trips for a user
app.get('/make-server-1123061f/trips', async (c) => {
  try {
    const authResult = await getAuthorizedUser(c);
    if (authResult.error) {
      return c.json({ error: authResult.error }, authResult.status);
    }
    const userId = authResult.user.id;

    // Get all trips for the user
    const trips = await kv.getByPrefix(`trip:${userId}:`);
    
    console.log(`Retrieved ${trips.length} trips for user: ${userId}`);
    return c.json({ trips: trips || [] });
  } catch (error) {
    console.error('Error fetching trips:', error);
    return c.json({ error: 'Internal server error while fetching trips' }, 500);
  }
});

// Get a specific trip by ID
app.get('/make-server-1123061f/trips/:id', async (c) => {
  try {
    const authResult = await getAuthorizedUser(c);
    if (authResult.error) {
      return c.json({ error: authResult.error }, authResult.status);
    }
    const userId = authResult.user.id;
    const tripId = c.req.param('id');

    const trip = await kv.get(`trip:${userId}:${tripId}`);
    
    if (!trip) {
      return c.json({ error: 'Trip not found' }, 404);
    }

    console.log(`Retrieved trip: ${tripId} for user: ${userId}`);
    return c.json({ trip });
  } catch (error) {
    console.error('Error fetching trip:', error);
    return c.json({ error: 'Internal server error while fetching trip' }, 500);
  }
});

// Update a trip
app.put('/make-server-1123061f/trips/:id', async (c) => {
  try {
    const authResult = await getAuthorizedUser(c);
    if (authResult.error) {
      return c.json({ error: authResult.error }, authResult.status);
    }
    const userId = authResult.user.id;
    const tripId = c.req.param('id');

    // Check if trip exists and belongs to user
    const existingTrip = await kv.get(`trip:${userId}:${tripId}`);
    if (!existingTrip) {
      return c.json({ error: 'Trip not found' }, 404);
    }

    const updates = await c.req.json();
    const updatedTrip = {
      ...existingTrip,
      ...updates,
      id: tripId, // Ensure ID doesn't change
      userId, // Ensure userId doesn't change
      updatedAt: new Date().toISOString(),
    };

    await kv.set(`trip:${userId}:${tripId}`, updatedTrip);
    
    console.log(`Trip updated successfully: ${tripId} for user: ${userId}`);
    return c.json({ trip: updatedTrip });
  } catch (error) {
    console.error('Error updating trip:', error);
    return c.json({ error: 'Internal server error while updating trip' }, 500);
  }
});

// Delete a trip
app.delete('/make-server-1123061f/trips/:id', async (c) => {
  try {
    const authResult = await getAuthorizedUser(c);
    if (authResult.error) {
      return c.json({ error: authResult.error }, authResult.status);
    }
    const userId = authResult.user.id;
    const tripId = c.req.param('id');

    // Check if trip exists
    const trip = await kv.get(`trip:${userId}:${tripId}`);
    if (!trip) {
      return c.json({ error: 'Trip not found' }, 404);
    }

    await kv.del(`trip:${userId}:${tripId}`);
    
    console.log(`Trip deleted successfully: ${tripId} for user: ${userId}`);
    return c.json({ message: 'Trip deleted successfully' });
  } catch (error) {
    console.error('Error deleting trip:', error);
    return c.json({ error: 'Internal server error while deleting trip' }, 500);
  }
});

// Health check
app.get('/make-server-1123061f/health', (c) => {
  return c.json({ status: 'ok', timestamp: new Date().toISOString() });
});

Deno.serve(app.fetch);
