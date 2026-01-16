# Database Setup Guide

This guide will help you set up the Supabase database for the SWB Party Needs app.

## Prerequisites

1. Create a Supabase account at [https://supabase.com](https://supabase.com)
2. Create a new project in Supabase

## Setup Steps

### 1. Create Database Tables

1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor** in the left sidebar
3. Copy the contents of `schema.sql` file
4. Paste it into the SQL Editor
5. Click **Run** to execute the SQL script

This will create:
- `users` table for user profiles
- `reservations` table for reservations
- Indexes for better performance
- Row Level Security (RLS) policies
- Triggers for automatic timestamp updates

### 2. Configure Authentication

Supabase Auth is already configured and will handle user authentication. The `users` table stores additional profile information linked to the auth users.

### 3. Set Up Environment Variables

Add your Supabase credentials to `app.json`:

```json
{
  "expo": {
    "extra": {
      "supabaseUrl": "YOUR_SUPABASE_PROJECT_URL",
      "supabaseAnonKey": "YOUR_SUPABASE_ANON_KEY"
    }
  }
}
```

To find these values:
1. Go to your Supabase project dashboard
2. Click on **Settings** (gear icon)
3. Click on **API** in the left sidebar
4. Copy the **Project URL** (supabaseUrl)
5. Copy the **anon/public** key (supabaseAnonKey)

### 4. Assign Staff Roles (Manual)

Since all registered users are automatically customers, staff roles need to be assigned manually:

**Option 1: Via Supabase Dashboard**
1. Go to **Table Editor** in Supabase dashboard
2. Select the `users` table
3. Find the user you want to make staff
4. Edit the row and change `role` from `customer` to `staff`
5. Save the changes

**Option 2: Via SQL Editor**
```sql
UPDATE users 
SET role = 'staff' 
WHERE email = 'staff@example.com';
```

**Option 3: Via Supabase Auth Dashboard**
1. Go to **Authentication** > **Users**
2. Find the user
3. Note their UUID
4. Go to **Table Editor** > `users`
5. Update the role for that user's UUID

## Database Schema

### Users Table

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key, references auth.users(id) |
| name | TEXT | User's full name |
| email | TEXT | User's email (unique) |
| phone | TEXT | User's phone number |
| role | TEXT | User role: 'customer' or 'staff' |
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

## Row Level Security (RLS)

The database uses Row Level Security to ensure:
- Customers can only view/modify their own reservations
- Staff can view/modify all reservations
- Users can only view/update their own profile
- Staff can view all user profiles

## Testing

After setup, you can test the database:

1. Register a new user through the app
2. Check the `users` table in Supabase to verify the user was created
3. Create a reservation through the app
4. Check the `reservations` table to verify the reservation was created
5. Assign a user as staff and verify they can see all reservations

## Troubleshooting

### Error: "relation does not exist"
- Make sure you've run the schema.sql script
- Check that tables were created in the correct database

### Error: "permission denied"
- Verify RLS policies are in place
- Check that the user is authenticated
- Verify user role in the users table

### Authentication not working
- Verify Supabase URL and Anon Key are correct
- Check Supabase Auth settings
- Ensure the user exists in auth.users table
