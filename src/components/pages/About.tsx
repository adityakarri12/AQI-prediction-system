import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { containerVariants, itemVariants } from '../../utils/helpers';
import Swal from 'sweetalert2';
import { LottieIcon } from '../LottieIcon';
import { SiReact, SiTailwindcss, SiTypescript, SiVite, SiPython, SiNodedotjs, SiFramer, SiTensorflow, SiScikitlearn, SiPandas, SiLinkedin } from 'react-icons/si';
import { HiChartBar } from 'react-icons/hi';

export const About: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const teamMembers = [
    {
      name: 'K. Aditya Lakshmi Narayan',
      role: 'Team Lead (Frontend & UI/UX)',
      emoji: '👨‍💻',
      desc: 'Leads development and crafts intuitive user interfaces',
      linkedin: 'https://www.linkedin.com/in/aditya-karri-7128a61b1/',
    },
    {
      name: 'K. H. V. S. Sai Teja',
      role: 'AI & ML Engineer',
      emoji: '🧠',
      desc: 'Architects machine learning models for accurate AQI predictions',
      linkedin: 'https://www.linkedin.com/in/sai-teja-kotipalli-8b83b7259',
    },
    {
      name: 'P. Keerthika',
      role: 'Tester & Documentation',
      emoji: '📝',
      desc: 'Ensures quality assurance and maintains comprehensive documentation',
      linkedin: 'https://www.linkedin.com/in/keerthika-padam-55a55a259',
    },
    {
      name: 'S. M. Gangadhar Reddy',
      role: 'Backend & API Developer',
      emoji: '⚙️',
      desc: 'Builds robust server-side logic and scalable APIs',
      linkedin: '#',
    },
    {
      name: 'R. Manoj',
      role: 'Data Scientist',
      emoji: '📊',
      desc: 'Analyzes complex environmental data for actionable insights',
      linkedin: 'https://www.linkedin.com/in/manoj-r-666bba253',
    },
  ];

  const teamColors = [
    'from-blue-500/20 to-cyan-500/20',
    'from-purple-500/20 to-pink-500/20',
    'from-rose-500/20 to-red-500/20',
    'from-emerald-500/20 to-green-500/20',
    'from-orange-500/20 to-amber-500/20'
  ];

  const teamGlows = [
    'rgba(59, 130, 246, 0.5)',
    'rgba(168, 85, 247, 0.5)',
    'rgba(244, 63, 94, 0.5)',
    'rgba(16, 185, 129, 0.5)',
    'rgba(249, 115, 22, 0.5)'
  ];

  const featureHoverClasses = [
    'hover:border-green-500',
    'hover:border-blue-500',
    'hover:border-purple-500',
    'hover:border-orange-500',
    'hover:border-pink-500',
    'hover:border-cyan-500'
  ];

  const techStack = [
    { name: 'React', icon: <SiReact />, color: '#61DAFB' },
    { name: 'TypeScript', icon: <SiTypescript />, color: '#3178C6' },
    { name: 'Tailwind', icon: <SiTailwindcss />, color: '#06B6D4' },
    { name: 'Vite', icon: <SiVite />, color: '#646CFF' },
    { name: 'Framer', icon: <SiFramer />, color: '#0055FF' },
    { name: 'Python', icon: <SiPython />, color: '#3776AB' },
    { name: 'Node.js', icon: <SiNodedotjs />, color: '#339933' },
    { name: 'Machine Learning', icon: <SiTensorflow />, color: '#FF6F00' },
  ];

  return (
    <motion.div 
      className="min-h-screen pt-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-white via-slate-50 to-white dark:from-slate-950 dark:via-slate-900 dark:to-slate-950"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
      transition={{ duration: 0.3 }}
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          className="text-center mb-20"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.h1 variants={itemVariants} className="text-5xl sm:text-6xl font-bold mb-4 flex items-center justify-center gap-4">
            <div className="w-24 h-24 flex-shrink-0 flex items-center justify-center">
              <LottieIcon animationFile="About.json" size="lg" />
            </div>
            <span>About Us</span>
          </motion.h1>
          <motion.p
            variants={itemVariants}
            className="text-xl text-slate-600 dark:text-slate-300 max-w-3xl mx-auto"
          >
            Meet the talented team building the future of air quality monitoring
          </motion.p>
        </motion.div>

        {/* Project Overview */}
        <motion.section
          className="mb-20"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          <motion.h2 variants={itemVariants} className="text-4xl font-bold mb-8 text-center">
            About This Project
          </motion.h2>
          <motion.div
            className="glass rounded-2xl p-12 max-w-4xl mx-auto hover:shadow-[0_0_50px_rgba(59,130,246,0.2)] transition-shadow duration-500 border border-white/20"
            variants={itemVariants}
          >
            <div className="space-y-6 text-slate-700 dark:text-slate-300">
              <p className="text-lg">
                <strong>AI-Based Air Pollution & AQI Prediction System</strong> is a comprehensive final-year project that combines artificial intelligence, real-time data analytics, and user-friendly design to address the critical issue of air quality monitoring.
              </p>

              <div>
                <h3 className="text-2xl font-bold mb-4">🎯 Project Objectives:</h3>
                <ul className="space-y-3 ml-4">
                  <li>✓ Provide real-time air quality monitoring using geolocation</li>
                  <li>✓ Predict future AQI values using machine learning algorithms</li>
                  <li>✓ Identify pollution sources and their contributions</li>
                  <li>✓ Offer explainable AI insights into predictions</li>
                  <li>✓ Provide health recommendations based on AQI levels</li>
                  <li>✓ Enable scenario analysis for policy makers</li>
                </ul>
              </div>
            </div>
          </motion.div>
        </motion.section>

        {/* Technology Stack */}
        <motion.section
          className="mb-20"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          <motion.h2 variants={itemVariants} className="text-4xl font-bold mb-12 text-center">
            Technology Stack
          </motion.h2>
          <div className="flex flex-wrap justify-center gap-8">
            {techStack.map((tech, idx) => (
              <motion.div
                key={idx}
                className="flex flex-col items-center gap-3"
                variants={itemVariants}
                whileHover={{ scale: 1.1, y: -5 }}
              >
                <div 
                  className="w-20 h-20 rounded-2xl glass flex items-center justify-center text-4xl shadow-lg transition-all duration-300"
                  style={{ color: tech.color, boxShadow: `0 0 20px ${tech.color}40` }}
                >
                  {tech.icon}
                </div>
                <span className="font-semibold text-slate-700 dark:text-slate-300">{tech.name}</span>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Team Members */}
        <motion.section
          className="mb-20"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          <motion.h2 variants={itemVariants} className="text-4xl font-bold mb-12 text-center">
            Our Team
          </motion.h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
            {teamMembers.map((member, idx) => (
              <motion.div
                key={idx}
                className="glass rounded-2xl p-8 text-center relative overflow-hidden group"
                variants={itemVariants}
                whileHover={{ translateY: -10, boxShadow: `0 20px 40px ${teamGlows[idx]}` }}
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${teamColors[idx]} opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10`} />
                <div className="text-6xl mb-4">{member.emoji}</div>
                <h3 className="text-xl font-bold mb-2 break-words">{member.name}</h3>
                <p className="text-sm font-semibold text-blue-600 dark:text-blue-400 mb-3">
                  {member.role}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">{member.desc}</p>
                
                <div className="flex justify-center">
                  <a 
                    href={member.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-400 hover:text-[#0077b5] transition-colors text-2xl transform hover:scale-110"
                  >
                    <SiLinkedin />
                  </a>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Features Developed */}
        <motion.section
          className="mb-20"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          <motion.h2 variants={itemVariants} className="text-4xl font-bold mb-8 text-center">
            Key Accomplishments
          </motion.h2>
          <div className="space-y-4 max-w-4xl mx-auto">
            {[
              {
                title: 'Live AQI Monitoring',
                desc: 'Real-time air quality detection with auto-geolocation and city/state information',
              },
              {
                title: 'AI Prediction Engine',
                desc: 'Advanced ML models predicting AQI from environmental parameters',
              },
              {
                title: 'Dynamic Backgrounds',
                desc: 'Responsive UI that changes based on AQI stages (good, safe, risk, etc.)',
              },
              {
                title: 'Explainable AI',
                desc: 'Feature importance analysis and SHAP explanations for transparency',
              },
              {
                title: 'What-If Analysis',
                desc: 'Scenario simulation to understand pollution impact on air quality',
              },
              {
                title: 'Health Recommendations',
                desc: 'Personalized health advice and remedies based on AQI levels',
              },
            ].map((item, idx) => (
              <motion.div
                key={idx}
                className={`glass rounded-xl p-6 border-l-4 border-transparent ${featureHoverClasses[idx]} transition-all duration-300`}
                variants={itemVariants}
                whileHover={{ x: 10, boxShadow: `0 10px 30px ${teamGlows[idx % teamGlows.length]}` }}
              >
                <h4 className="text-xl font-bold mb-2">✨ {item.title}</h4>
                <p className="text-slate-600 dark:text-slate-400">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Contact Section */}
        <motion.section
          className="text-center py-20 mb-20"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.h2 variants={itemVariants} className="text-4xl font-bold mb-8">
            Get in Touch
          </motion.h2>
          <motion.p
            variants={itemVariants}
            className="text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto mb-12"
          >
            Have questions or feedback? We'd love to hear from you! Fill out the form below.
          </motion.p>
          
          <motion.form
            variants={itemVariants}
            className="glass rounded-2xl p-8 max-w-2xl mx-auto text-left border border-white/20 bg-white/40 dark:bg-slate-800/40 backdrop-blur-md"
            onSubmit={(e) => {
              e.preventDefault();
              Swal.fire({
                title: 'Message Sent!',
                text: 'Thank you for contacting us. We will get back to you soon.',
                icon: 'success',
                confirmButtonColor: '#3B82F6',
                background: '#1E293B',
                color: '#fff',
              });
              setFormData({ name: '', email: '', subject: '', message: '' });
            }}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-xl bg-white/50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  placeholder="John Doe"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-xl bg-white/50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  placeholder="john@example.com"
                />
              </div>
            </div>
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">Subject</label>
              <input
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 rounded-xl bg-white/50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                placeholder="Project Inquiry"
              />
            </div>
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">Message</label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                required
                rows={4}
                className="w-full px-4 py-3 rounded-xl bg-white/50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none"
                placeholder="Your message here..."
              />
            </div>
            <motion.button
              type="submit"
              className="w-full py-4 rounded-xl font-bold text-lg bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg hover:shadow-blue-500/30 transition-all"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              Send Message
            </motion.button>
          </motion.form>
        </motion.section>
      </div>
    </motion.div>
  );
};

export default About;
