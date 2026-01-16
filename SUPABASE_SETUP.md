# Supabase Setup Guide

This guide will help you set up Supabase for the SWB Party Needs app.

## Prerequisites

1. Create a Supabase account at [https://supabase.com](https://supabase.com)
2. Create a new project in Supabase

## Step 1: Create Database Tables

1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor** in the left sidebar
3. Open the file `database/schema.sql`
4. Copy the entire contents
5. Paste it into the SQL Editor
6. Click **Run** to execute the SQL script

This will create:
- `users` table for user profiles
- `reservations` table for reservations
- Indexes for better performance
- Row Level Security (RLS) policies
- Triggers for automatic timestamp updates

## Step 2: Configure App Credentials

1. In your Supabase dashboard, go to **Settings** (gear icon)
2. Click on **API** in the left sidebar
3. Copy the **Project URL** (this is your `supabaseUrl`)
4. Copy the **anon/public** key (this is your `supabaseAnonKey`)

## Step 3: Add Credentials to app.json

Update your `app.json` file to include your Supabase credentials:

```json
{
  "expo": {
    "name": "SWB Party Needs",
    "slug": "swb-app",
    "version": "1.0.0",
    "orientation": "portrait",
    "extra": {
      "supabaseUrl": "YOUR_SUPABASE_PROJECT_URL",
      "supabaseAnonKey": "YOUR_SUPABASE_ANON_KEY"
    },
    ...
  }
}
```

Replace:
- `YOUR_SUPABASE_PROJECT_URL` with your Project URL from Step 2
- `YOUR_SUPABASE_ANON_KEY` with your anon/public key from Step 2

## Step 4: Install Dependencies

Make sure you have installed all dependencies:

```bash
npm install
```

The following Supabase-related packages should be installed:
- `@supabase/supabase-js`
- `react-native-url-polyfill`
- `expo-constants`

## Step 5: Assign Staff Roles (Manual)

Since all registered users are automatically assigned the "customer" role, staff roles must be assigned manually:

### Option 1: Via Supabase Dashboard (Recommended)

1. Go to **Table Editor** in your Supabase dashboard
2. Select the `users` table
3. Find the user you want to make staff (you can search by email)
4. Click on the row to edit it
5. Change the `role` field from `customer` to `staff`
6. Click **Save**

### Option 2: Via SQL Editor

1. Go to **SQL Editor** in your Supabase dashboard
2. Run the following SQL (replace the email with the actual user email):

```sql
UPDATE users 
SET role = 'staff' 
WHERE email = 'staff@example.com';
```

## Testing

After setup, test the integration:

1. Start the app: `npm start`
2. Register a new user through the app
3. Check the `users` table in Supabase to verify the user was created with role `customer`
4. Create a reservation through the app
5. Check the `reservations` table to verify the reservation was created
6. Assign a user as staff (see Step 5)
7. Log out and log back in with that user
8. Verify they can see the "Manage" tab and all reservations

## Troubleshooting

### Error: "relation does not exist"
- Make sure you've run the `schema.sql` script in the SQL Editor
- Check that tables were created in the correct database

### Error: "permission denied" or RLS errors
- Verify RLS policies are in place (they should be created by the schema.sql script)
- Check that the user is authenticated
- Verify user role in the users table

### Authentication not working
- Verify Supabase URL and Anon Key are correct in `app.json`
- Check Supabase Auth settings in the dashboard
- Ensure the user exists in the `auth.users` table (created automatically by Supabase Auth)

### Data not persisting
- Check browser console/React Native debugger for errors
- Verify Supabase connection is working
- Check RLS policies allow the operations you're trying to perform

## Database Schema

### Users Table

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key, references auth.users(id) |
| name | TEXT | User's full name |
| email | TEXT | User's email (unique) |
| phone | TEXT | User's phone number |
| role | TEXT | User role: 'customer' or 'staff' (default: 'customer') |
| created_at | TIMESTAMP | Account creation timestamp |
| updated_at | TIMESTAMP | Last update timestamp |

### Reservations Table

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| user_id | UUID | Foreign key to users.id |
| customer_name | TEXT | Customer name for reservation |
| customer_email | TEXT | Customer email |
| customer_phone | TEXT | Customer phone |
| service | TEXT | Service type |
| date | DATE | Reservation date |
| time | TIME | Reservation time |
| guests | INTEGER | Number of guests |
| status | TEXT | Status: 'pending', 'confirmed', or 'cancelled' |
| notes | TEXT | Additional notes |
| created_at | TIMESTAMP | Reservation creation timestamp |
| updated_at | TIMESTAMP | Last update timestamp |

## Security

The database uses Row Level Security (RLS) to ensure:
- Customers can only view/modify their own reservations
- Staff can view/modify all reservations
- Users can only view/update their own profile
- Staff can view all user profiles

All authentication is handled by Supabase Auth, which provides secure password hashing and session management.
