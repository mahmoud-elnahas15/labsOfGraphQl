const express = require('express');
const { ApolloServer, gql } = require('apollo-server-express');

// In-memory data storage
let students = [
  {
    id: "1",
    name: "Ahmed Hassan",
    email: "ahmed@iti.edu",
    age: 22,
    major: "Computer Science"
  },
  {
    id: "2",
    name: "Fatma Ali",
    email: "fatma@iti.edu",
    age: 21,
    major: "Information Systems"
  }
];

let courses = [
  {
    id: "1",
    title: "Data Structures",
    code: "CS201",
    credits: 3,
    instructor: "Dr. Mohamed"
  },
  {
    id: "2",
    title: "Database Systems",
    code: "CS301",
    credits: 4,
    instructor: "Dr. Sarah"
  }
];

// Enrollment tracking (studentId -> [courseIds])
let enrollments = {
  "1": ["1", "2"],  // Ahmed enrolled in both courses
  "2": ["2"]        // Fatma enrolled in Database Systems
};

// ============= TODO: DEFINE YOUR SCHEMA HERE =============


const typeDefs = gql`
  type Student {
    id:ID!
    name:String!
    email:String!
    age:Int!
    major:String!
    course:[Course!]!

  }
  type Course {
     id:ID!
     title:String!
     code:String!
     credits:Int!
     instructor:String!
     Students:[Student!]!
  }

  type Query {
    students:[Student!]!
    getstudent(id:ID!):Student
    getAllCourses:[Course!]!
    getCourse(id:ID!):Course

  }
  type  Mutation{
    addStudent(name:String!,email:String!,age:Int!,major:String!):Student!
    updateStudent(id:ID!,name:String,email:String,age:Int,major:String):Student!
    deleteStudent(id:ID!):String!

    addCource(title:String!,code:String!,credits:Int!,instructor:String!):Course!
    updateCourse(id:ID!,title:String,code:String,credits:Int,instructor:String):Course!
    deleteCourse(id:ID!):String!

    enrollStudent(studentId:ID!,courseId:ID!):String

    
  }
`;
const resolvers={
  Query:{
   students:()=>students,
   getstudent:(_,{id})=>students.find(std=>std.id===id),
   getAllCourses:()=>courses,
   getCourse:(_,{id})=>courses.find(crs=>crs.id===id)
  },
  Mutation:{
    addStudent:(_,{name,email,age,major})=>{
    const student=students.find(std=>std.email===email);
      if (student) {
        throw new Error('Email is already in use.');
      }
      const newStudent={
        id:String(students.length+1),
        name,
        email,
        age,
        major
      }
      enrollments[newStudent.id] = []; 
      students.push(newStudent);
      return newStudent;
    },
    updateStudent:(_,{id,name,email,age,major})=>{
      const student=students.find(std=>std.id===id);
      if (!student) {
        throw new Error('Student not found.');
          }
      if (email) {
        const existingStudent = students.find(std => std.email === email);
        if (existingStudent && existingStudent.id !== id) {
          throw new Error('Email is already in use.');
        }
        student.email = email;
      }
      if (name) {
        student.name = name;
      }
      if (age) {
        student.age = age;
      }
      if (major) {
        student.major = major;
      }
      return student;
    },
    deleteStudent:(_,{id})=>{
      const index=students.findIndex(std=>std.id===id);
      if (index===-1) {
        throw new Error('Student not found.');
      }
      students.splice(index,1);
      delete enrollments[id];
      return 'Student deleted successfully.';
    },
    
    addCource:(_,{title,code,credits,instructor})=>{
      const course=courses.find(crs=>crs.code===code);
      if (course) {
        throw new Error('Code is already in use.');
      }
      const newCourse={
        id:String(courses.length+1),
        title,
        code,
        credits,
        instructor
      }
      courses.push(newCourse);
      return newCourse;
    },
    updateCourse:(_,{id,title,code,credits,instructor})=>{
      const course=courses.find(crs=>crs.id===id);
      if (!course) {
        throw new Error('Course not found.');
          }
      if (code) {
        const existingCourse = courses.find(  crs => crs.code === code);
        if (existingCourse && existingCourse.id !== id) {
          throw new Error('Code is already in use.');
        }
        course.code = code;
      }
      if (title) {
        course.title = title;
      }
      if (credits) {
        course.credits = credits;
      }
      if (instructor) {
        course.instructor = instructor;
      }
      return course;
      
    },
    deleteCourse:(_,{id})=>{
      const index=courses.findIndex(crs=>crs.id===id);
      if (index===-1) {
        throw new Error('Course not found.');
      }
      courses.splice(index,1);
      return 'Course deleted successfully.';
    },
    
    
    enrollStudent:(_,{studentId,courseId})=>{
      const student=students.find(std=>std.id===studentId);
      const course=courses.find(crs=>crs.id===courseId);
      if (!student) {
        throw new Error('Student not found.');
      }
      if (!course) {
        throw new Error('Course not found.');
      }
      if (enrollments[studentId].includes(courseId)) {
        throw new Error('Student is already enrolled in this course.');
      }
      enrollments[studentId].push(courseId);
      return 'Student enrolled successfully.';
    } 
  },
  Student:{
    course:({id})=>courses.filter(crs=>(enrollments[id] || []).includes(crs.id))
  },
  Course:{
    Students:({id})=>students.filter(std=>(enrollments[std.id] || []).includes(id))
  }

}

async function start() {
  const app = express();
  const server = new ApolloServer({
    typeDefs,
    resolvers,
  });
  await server.start();
  server.applyMiddleware({ app, path: '/graphql' });
  app.listen({ port: 4000 }, () => {
    console.log("app running on port 4000");
  });
}

start();