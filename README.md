# GSP Skill Spark<sup>+</sup>

![GSP Skill SparkLogo](src/assets/gsp.png)

A modern web application designed to evaluate and visualize your team's skills, identify training needs, and discover skill gaps.

## What You Can Do With This Application

- Add your team members
- Define skill groups and specific skills
- Evaluate skill levels for each team member
- Create a visual matrix of team skills
- Analyze your skill distribution

This application will help you better plan your team resources, identify training needs, and see skill gaps.

## Features

- Analyze team competencies
- Organize skills under customizable groups
- View individual and group average scores
- Evaluate results through tables, colored cells, and graphs

## Technologies

- React 19
- TypeScript
- Vite
- TailwindCSS
- Chart.js

## Installation & Setup

```bash
# Clone the repository
git clone https://github.com/yourusername/gsp-skill-spark.git 
cd gsp-skill-spark

# Install dependencies
npm install

# Start the development server
npm run dev
```

The application will be available at `http://localhost:4000`

## Building for Production

```bash
# Build the application
npm run build

# Preview the production build
npm run preview
```

The build artifacts will be stored in the `dist/` directory.

## Data Structure

The application uses JSON format for data import/export. A sample format is:

```json
{
  "teamName": "Your Team Name",
  "employees": [
    {
      "name": "Employee Name",
      "skills": [
        { 
          "skill": "Skill Name", 
          "score": 3,
          "group": "Group Name" 
        }
      ]
    }
  ],
  "groups": [
    {
      "name": "Group Name",
      "shortName": "Short Name",
      "hasAverage": true
    }
  ]
}
```

## License

This project is licensed under the MIT License.
