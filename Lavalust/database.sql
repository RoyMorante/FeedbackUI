-- Create database
CREATE DATABASE IF NOT EXISTS sentiment_feedback;
USE sentiment_feedback;

-- Feedback table
CREATE TABLE IF NOT EXISTS feedback (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    role ENUM('Student', 'Parent', 'Teacher') NOT NULL DEFAULT 'Student',
    category VARCHAR(100) NOT NULL,
    message TEXT NOT NULL,
    sentiment ENUM('positive', 'neutral', 'negative') DEFAULT 'neutral',
    confidence DECIMAL(5,4) DEFAULT 0.0000,
    is_reviewed TINYINT(1) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert sample data
INSERT INTO feedback (name, role, category, message, sentiment, confidence, is_reviewed, created_at) VALUES
('Juan Dela Cruz', 'Student', 'LMS', 'The LMS is great but sometimes slow during peak hours', 'neutral', 0.7500, 0, '2025-01-10 10:00:00'),
('Maria Santos', 'Parent', 'Communication', 'Love the SMS notifications! Very helpful for tracking my child', 'positive', 0.9200, 0, '2025-01-10 11:30:00'),
('Ana Reyes', 'Student', 'Facilities', 'The library needs more study spaces and better lighting', 'negative', 0.8100, 0, '2025-01-09 14:00:00'),
('Pedro Garcia', 'Parent', 'Teachers', 'Teachers are very responsive and helpful with questions', 'positive', 0.8800, 0, '2025-01-09 09:15:00'),
('Sofia Martinez', 'Student', 'Payments', 'Online payment is convenient but sometimes has errors', 'neutral', 0.6500, 0, '2025-01-08 16:45:00');
