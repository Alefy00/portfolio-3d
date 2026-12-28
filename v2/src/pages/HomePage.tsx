import { About } from '../sections/About'
import { Contact } from '../sections/Contact'
import { Experience } from '../sections/Experience'
import { Hero } from '../sections/Hero'
import { Lab } from '../sections/Lab'
import { Projects } from '../sections/Projects'
import { Specialties } from '../sections/Specialties'

export function HomePage() {
  return (
    <>
      <Hero />
      <Projects />
      <Experience />
      <About />
      <Specialties />
      <Lab />
      <Contact />
    </>
  )
}
