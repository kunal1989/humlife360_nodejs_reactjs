-- phpMyAdmin SQL Dump
-- version 5.1.1deb5ubuntu1
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Dec 20, 2026 at 07:44 PM
-- Server version: 10.6.23-MariaDB-0ubuntu0.22.04.1
-- PHP Version: 8.1.2-1ubuntu2.29

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `hl360_newapp_test`
--

-- --------------------------------------------------------

--
-- Table structure for table `customer_activity_data`
--

CREATE TABLE `customer_activity_data` (
  `customer_activity_id` int(11) NOT NULL,
  `customer_id` int(11) DEFAULT NULL,
  `activity_category_met_id` int(11) DEFAULT NULL,
  `new_activity_id` int(11) DEFAULT NULL,
  `duration_mins` float DEFAULT 0,
  `calorie_value` float DEFAULT 0,
  `event_local_datetime` datetime DEFAULT NULL,
  `previous_record_id` int(11) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `create_datetime` datetime DEFAULT current_timestamp(),
  `is_updated` tinyint(1) DEFAULT 0,
  `update_datetime` datetime DEFAULT NULL ON UPDATE current_timestamp(),
  `is_deleted` tinyint(1) DEFAULT 0,
  `delete_datetime` datetime DEFAULT NULL,
  `record_local_timezone` varchar(150) DEFAULT NULL,
  `record_location` varchar(150) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `customer_blood_glucose_data`
--

CREATE TABLE `customer_blood_glucose_data` (
  `customer_blood_glucose_id` int(11) NOT NULL,
  `customer_id` int(11) DEFAULT NULL,
  `blood_glucose_event_id` int(11) DEFAULT NULL,
  `blood_glucose_value` float DEFAULT NULL,
  `event_local_datetime` datetime DEFAULT NULL,
  `previous_record_id` int(11) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `create_datetime` datetime DEFAULT current_timestamp(),
  `is_updated` tinyint(1) DEFAULT 0,
  `update_datetime` datetime DEFAULT NULL ON UPDATE current_timestamp(),
  `is_deleted` tinyint(1) DEFAULT 0,
  `delete_datetime` datetime DEFAULT NULL,
  `record_local_timezone` varchar(150) DEFAULT NULL,
  `record_location` varchar(150) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `customer_details`
--

CREATE TABLE `customer_details` (
  `customer_id` int(11) NOT NULL,
  `login_id` int(11) DEFAULT NULL,
  `first_name` varchar(20) DEFAULT NULL,
  `last_name` varchar(20) DEFAULT NULL,
  `photo` varchar(50) DEFAULT NULL,
  `address_1` varchar(100) DEFAULT NULL,
  `address_2` varchar(100) DEFAULT NULL,
  `city` varchar(50) DEFAULT NULL,
  `state` varchar(50) DEFAULT NULL,
  `pincode` int(11) DEFAULT NULL,
  `country` varchar(20) DEFAULT NULL,
  `region` varchar(20) DEFAULT NULL,
  `date_of_birth` date DEFAULT NULL,
  `gender` varchar(10) DEFAULT NULL,
  `time_to_call` time DEFAULT NULL,
  `institutional_id` int(11) DEFAULT NULL,
  `individual_id` varchar(244) DEFAULT NULL,
  `first_login_tutorial` int(1) NOT NULL DEFAULT 0,
  `is_active` tinyint(1) DEFAULT NULL,
  `create_datetime` datetime DEFAULT current_timestamp(),
  `update_datetime` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `is_deleted` tinyint(1) DEFAULT 0,
  `delete_datetime` date DEFAULT NULL,
  `timezone` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `master_activities`
--

CREATE TABLE `master_activities` (
  `activity_id` int(11) NOT NULL,
  `activity_name` varchar(100) DEFAULT NULL,
  `color_code` varchar(10) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT NULL,
  `create_datetime` datetime DEFAULT current_timestamp(),
  `update_datetime` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `master_activity_categories`
--

CREATE TABLE `master_activity_categories` (
  `activity_category_id` int(11) NOT NULL,
  `activity_category_name` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `master_activity_category_met`
--

CREATE TABLE `master_activity_category_met` (
  `activity_category_met_id` int(11) NOT NULL,
  `activity_id` int(11) DEFAULT NULL,
  `activity_category_id` int(11) DEFAULT NULL,
  `met_value` float DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `master_activity_quick_pick`
--

CREATE TABLE `master_activity_quick_pick` (
  `quick_pick_id` int(11) NOT NULL,
  `activity_category_met_id` int(11) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `master_blood_glucose_events`
--

CREATE TABLE `master_blood_glucose_events` (
  `blood_glucose_event_id` int(11) NOT NULL,
  `seq_num` int(11) DEFAULT NULL,
  `blood_glucose_event` varchar(50) DEFAULT NULL,
  `unit` varchar(10) DEFAULT NULL,
  `min_value` float DEFAULT NULL,
  `green_max` float DEFAULT NULL,
  `yello_max` float DEFAULT NULL,
  `max_value` float DEFAULT NULL,
  `description` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `user_login`
--

CREATE TABLE `user_login` (
  `login_id` int(11) NOT NULL,
  `email` varchar(50) DEFAULT NULL,
  `password` varchar(100) DEFAULT NULL,
  `country_code` int(11) DEFAULT NULL,
  `mobile` bigint(10) DEFAULT NULL,
  `user_type_id` int(11) NOT NULL,
  `verification_code` varchar(10) DEFAULT NULL,
  `is_verified` tinyint(1) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT NULL,
  `dsra_session_id` varchar(244) DEFAULT NULL,
  `create_datetime` datetime DEFAULT current_timestamp(),
  `update_datetime` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `delete_datetime` datetime DEFAULT NULL,
  `timezone` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `customer_activity_data`
--
ALTER TABLE `customer_activity_data`
  ADD PRIMARY KEY (`customer_activity_id`),
  ADD KEY `customer_id` (`customer_id`),
  ADD KEY `activity_category_met_id` (`activity_category_met_id`),
  ADD KEY `new_activity_id` (`new_activity_id`),
  ADD KEY `previous_record_id` (`previous_record_id`);

--
-- Indexes for table `customer_blood_glucose_data`
--
ALTER TABLE `customer_blood_glucose_data`
  ADD PRIMARY KEY (`customer_blood_glucose_id`),
  ADD KEY `customer_id` (`customer_id`),
  ADD KEY `blood_glucose_event_id` (`blood_glucose_event_id`),
  ADD KEY `previous_record_id` (`previous_record_id`);

--
-- Indexes for table `customer_details`
--
ALTER TABLE `customer_details`
  ADD PRIMARY KEY (`customer_id`),
  ADD KEY `login_id` (`login_id`);

--
-- Indexes for table `master_activities`
--
ALTER TABLE `master_activities`
  ADD PRIMARY KEY (`activity_id`);

--
-- Indexes for table `master_activity_categories`
--
ALTER TABLE `master_activity_categories`
  ADD PRIMARY KEY (`activity_category_id`);

--
-- Indexes for table `master_activity_category_met`
--
ALTER TABLE `master_activity_category_met`
  ADD PRIMARY KEY (`activity_category_met_id`),
  ADD KEY `activity_id` (`activity_id`),
  ADD KEY `activity_category_id` (`activity_category_id`);

--
-- Indexes for table `user_login`
--
ALTER TABLE `user_login`
  ADD PRIMARY KEY (`login_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `customer_blood_glucose_data`
--
ALTER TABLE `customer_blood_glucose_data`
  MODIFY `customer_blood_glucose_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `customer_details`
--
ALTER TABLE `customer_details`
  MODIFY `customer_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `user_login`
--
ALTER TABLE `user_login`
  MODIFY `login_id` int(11) NOT NULL AUTO_INCREMENT;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
