import java from 'devicon/icons/java/java-original.svg'
import c from 'devicon/icons/c/c-original.svg'
import cplusplus from 'devicon/icons/cplusplus/cplusplus-original.svg'
import javascript from 'devicon/icons/javascript/javascript-original.svg'
import typescript from 'devicon/icons/typescript/typescript-original.svg'
import spring from 'devicon/icons/spring/spring-original.svg'
import apache from 'devicon/icons/apache/apache-original.svg'
import maven from 'devicon/icons/maven/maven-original.svg'
import mysql from 'devicon/icons/mysql/mysql-original.svg'
import postgresql from 'devicon/icons/postgresql/postgresql-original.svg'
import redis from 'devicon/icons/redis/redis-original.svg'
import github from 'devicon/icons/github/github-original.svg'
import git from 'devicon/icons/git/git-original.svg'
import vscode from 'devicon/icons/vscode/vscode-original.svg'
import docker from 'devicon/icons/docker/docker-original.svg'
import railway from 'devicon/icons/railway/railway-original.svg'
import vercel from 'devicon/icons/vercel/vercel-original.svg'
import react from 'devicon/icons/react/react-original.svg'
import python from 'devicon/icons/python/python-original.svg'
import streamlit from 'devicon/icons/streamlit/streamlit-original.svg'
import sqlite from 'devicon/icons/sqlite/sqlite-original.svg'
import scikitlearn from 'devicon/icons/scikitlearn/scikitlearn-original.svg'
import pandas from 'devicon/icons/pandas/pandas-original.svg'
import html5 from 'devicon/icons/html5/html5-original.svg'
import css3 from 'devicon/icons/css3/css3-original.svg'
import linkedin from 'devicon/icons/linkedin/linkedin-original.svg'

// Original artwork from Devicon, Spring and OpenRouter. Labels remain readable without images.
const marks = {
  'Java': java,
  'C': c,
  'C++': cplusplus,
  'JavaScript': javascript,
  'TypeScript': typescript,
  'Spring WebFlux': spring,
  'Apache Tika': apache,
  'Maven': maven,
  'MySQL': mysql,
  'PostgreSQL': postgresql,
  'Redis': redis,
  'GitHub': github,
  'Git': git,
  'VS Code': vscode,
  'Docker': docker,
  'Railway': railway,
  'Vercel': vercel,
  'React': react,
  'Python': python,
  'Streamlit': streamlit,
  'SQLite': sqlite,
  'scikit-learn': scikitlearn,
  'Pandas': pandas,
  'HTML': html5,
  'CSS': css3,
  'LinkedIn': linkedin,
  'Java 21': java,
  'Spring Boot': '/spring-boot.svg',
  OpenRouter: '/openrouter.svg',
  'OpenRouter API': '/openrouter.svg'
}

export function mark(name) {
  return marks[name] ? `<img class="tech-mark" width="20" height="20" alt="" src="${marks[name]}">` : ''
}

export const labels = names => names.map(name => '<span>' + mark(name) + name + '</span>').join('')
