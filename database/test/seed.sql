-- phpMyAdmin SQL Dump
-- version 5.1.1deb5ubuntu1
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Dec 20, 2026 at 07:45 PM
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

--
-- Dumping data for table `customer_details`
--

INSERT INTO `customer_details` (`customer_id`, `login_id`, `first_name`, `last_name`, `photo`, `address_1`, `address_2`, `city`, `state`, `pincode`, `country`, `region`, `date_of_birth`, `gender`, `time_to_call`, `institutional_id`, `individual_id`, `first_login_tutorial`, `is_active`, `create_datetime`, `update_datetime`, `is_deleted`, `delete_datetime`, `timezone`) VALUES
(1558, 1623, 'Dushyant', 'Kushwah', NULL, 'Sudama Nagar', '', 'Indore', 'Madhya Pradesh', 452009, 'India', 'Asia', '1969-06-12', 'male', '23:30:00', NULL, NULL, 1, 1, '2026-01-07 19:25:49', '2026-09-13 19:04:48', 0, NULL, 'Asia/Calcutta');

--
-- Dumping data for table `master_activities`
--

INSERT INTO `master_activities` (`activity_id`, `activity_name`, `color_code`, `is_active`, `create_datetime`, `update_datetime`) VALUES
(1, 'Bicycling', '#FF5733', 1, '2020-12-11 13:28:57', '2020-12-11 13:28:57'),
(2, 'Conditioning', '#FF9933', 1, '2020-12-11 13:28:57', '2020-12-11 13:28:57'),
(3, 'Dancing', '#FFE333', 1, '2020-12-11 13:28:57', '2020-12-11 13:28:57'),
(4, 'Home Activity', '#BEFF33', 1, '2020-12-11 13:28:57', '2020-12-11 13:28:57'),
(5, 'Lawn & Garden', '#33FF36', 1, '2020-12-11 13:28:57', '2020-12-11 13:28:57'),
(6, 'Music', '#33FFA2', 1, '2020-12-11 13:28:57', '2020-12-11 13:28:57'),
(7, 'Running/Jogging', '#33E9FF', 1, '2020-12-11 13:28:57', '2020-12-11 13:28:57'),
(8, 'Sexual Activity', '#339FFF', 1, '2020-12-11 13:28:57', '2020-12-11 13:28:57'),
(9, 'Billiards', '#336BFF', 1, '2020-12-11 13:28:57', '2020-12-11 13:28:57'),
(10, 'Darts, Wall Or Lawn', '#3F33FF', 1, '2020-12-11 13:28:57', '2020-12-11 13:28:57'),
(11, 'Football , Baselball, Catch (USA)', '#9933FF', 1, '2020-12-11 13:28:57', '2020-12-11 13:28:57'),
(12, 'Bowling', '#E333FF', 1, '2020-12-11 13:28:57', '2020-12-11 13:28:57'),
(13, 'Frisbee Playing, General', '#FF33D1', 1, '2020-12-11 13:28:57', '2020-12-11 13:28:57'),
(14, 'Volleyball', '#FF3390', 1, '2020-12-11 13:28:57', '2020-12-11 13:28:57'),
(15, 'Trampoline', '#FF336E', 1, '2020-12-11 13:28:57', '2020-12-11 13:28:57'),
(16, 'Gymnastics', '#FF333F', 1, '2020-12-11 13:28:57', '2020-12-11 13:28:57'),
(17, 'Football (World) ', '#773A3D', 1, '2020-12-11 13:28:57', '2020-12-11 13:28:57'),
(18, 'Table Tennis, Ping Pong', '#A27A7C', 1, '2020-12-11 13:28:57', '2020-12-11 13:28:57'),
(19, 'Volleyball', '#4F8456', 1, '2020-12-11 13:28:57', '2020-12-11 13:28:57'),
(20, 'Basketball, Shooting Baskets', '#B8D4BC', 1, '2020-12-11 13:28:57', '2020-12-11 13:28:57'),
(21, 'Tennis, Doubles', '#467981', 1, '2020-12-11 13:28:57', '2020-12-11 13:28:57'),
(22, 'Tennis, Singles', '#467981', 1, '2020-12-11 13:28:57', '2020-12-11 13:28:57'),
(23, 'Cricket', '#1A5F6A', 1, '2020-12-11 13:28:57', '2020-12-11 13:28:57'),
(24, 'Rock Climbing, Rappelling', '#9A9B4E', 1, '2020-12-11 13:28:57', '2020-12-11 13:28:57'),
(25, 'Badminton, Singles', '#747526', 1, '2020-12-11 13:28:57', '2020-12-11 13:28:57'),
(26, 'Badminton, Doubles', '#747526', 1, '2020-12-11 13:28:57', '2020-12-11 13:28:57'),
(27, 'Walking', '#05FAF2', 1, '2020-12-11 13:28:57', '2020-12-11 13:28:57'),
(28, 'Swimming', '#064E4C', 1, '2020-12-11 13:28:57', '2020-12-11 13:28:57'),
(29, 'Yoga', NULL, 1, '2021-01-03 11:04:30', '2021-01-03 11:04:30'),
(30, 'Chair exercises', '#747526', 1, '2025-12-19 12:58:50', '2025-12-19 12:58:50'),
(31, 'Chair squat', '#064E4C', 1, '2025-12-19 13:23:50', '2025-12-19 13:23:50'),
(32, 'Heel raises', '#064E4C', 1, '2025-12-19 13:23:50', '2025-12-19 13:23:50'),
(33, 'Seated Arm Raises', '#064E4C', 1, '2025-12-19 13:23:50', '2025-12-19 13:23:50'),
(34, 'Plank', '#747526', 1, '2026-01-09 11:52:35', '2026-01-09 11:52:35'),
(35, 'Brisk Walking', '#064E4C', 1, '2026-01-09 12:07:42', '2026-01-09 12:07:42');

--
-- Dumping data for table `master_activity_categories`
--

INSERT INTO `master_activity_categories` (`activity_category_id`, `activity_category_name`) VALUES
(1, 'Low'),
(2, 'Medium'),
(3, 'High');

--
-- Dumping data for table `master_activity_category_met`
--

INSERT INTO `master_activity_category_met` (`activity_category_met_id`, `activity_id`, `activity_category_id`, `met_value`) VALUES
(1, 1, 1, 3.5),
(2, 1, 2, 7.5),
(3, 1, 3, 8.5),
(4, 2, 1, 5.5),
(5, 2, 2, 8.8),
(6, 2, 3, 14),
(7, 3, 1, 4.5),
(8, 3, 2, 7.3),
(9, 3, 3, 11.3),
(10, 4, 1, 2),
(11, 4, 2, 4.5),
(12, 4, 3, 9),
(13, 5, 1, 3),
(14, 5, 2, 5.3),
(15, 5, 3, 8.3),
(16, 6, 1, 1.8),
(17, 6, 2, 2.3),
(18, 6, 3, 5.5),
(19, 7, 1, 4.5),
(20, 7, 2, 10),
(21, 7, 3, 23),
(22, 8, 1, 1.3),
(23, 8, 2, 1.8),
(24, 8, 3, 2.8),
(25, 9, 1, 2.5),
(26, 9, 2, 2.5),
(27, 9, 3, 2.5),
(28, 10, 1, 2.5),
(29, 10, 2, 2.5),
(30, 10, 3, 2.5),
(31, 11, 1, 2.5),
(32, 11, 2, 4.5),
(33, 11, 3, 6.5),
(34, 12, 1, 3),
(35, 12, 2, 4),
(36, 12, 3, 5),
(37, 13, 1, 3),
(38, 13, 2, 4),
(39, 13, 3, 5),
(40, 14, 1, 3),
(41, 14, 2, 5),
(42, 14, 3, 7),
(43, 15, 1, 3.5),
(44, 15, 2, 5),
(45, 15, 3, 7),
(46, 16, 1, 3.8),
(47, 16, 2, 6),
(48, 16, 3, 8),
(49, 17, 1, 4),
(50, 17, 2, 6),
(51, 17, 3, 8),
(52, 18, 1, 4),
(53, 18, 2, 6),
(54, 18, 3, 8),
(55, 19, 1, 4),
(56, 19, 2, 6),
(57, 19, 3, 8),
(58, 20, 1, 4.5),
(59, 20, 2, 5.5),
(60, 20, 3, 6.5),
(61, 21, 1, 4.5),
(62, 21, 2, 5.5),
(63, 21, 3, 6.5),
(64, 22, 1, 6),
(65, 22, 2, 8),
(66, 22, 3, 10),
(67, 23, 1, 4.8),
(68, 23, 2, 5.8),
(69, 23, 3, 6.8),
(70, 24, 1, 5),
(71, 24, 2, 6),
(72, 24, 3, 7),
(73, 25, 1, 6),
(74, 25, 2, 8),
(75, 25, 3, 10),
(76, 26, 1, 5),
(77, 26, 2, 6),
(78, 26, 3, 7),
(79, 27, 1, 2.5),
(80, 27, 2, 4),
(81, 27, 3, 8.8),
(82, 28, 1, 3.5),
(83, 28, 2, 4.8),
(84, 28, 3, 10),
(128, 29, 1, 2.3),
(129, 29, 2, 2.5),
(130, 29, 3, 3.3),
(131, 30, 2, 4.3),
(132, 31, 2, 6),
(133, 32, 2, 2.5),
(134, 33, 2, 2.8),
(135, 34, 1, 3.3),
(136, 35, 1, 5);

--
-- Dumping data for table `master_activity_quick_pick`
--

INSERT INTO `master_activity_quick_pick` (`quick_pick_id`, `activity_category_met_id`, `is_active`) VALUES
(1, 20, 1),
(2, 80, 1),
(3, 129, 1);

--
-- Dumping data for table `master_blood_glucose_events`
--

INSERT INTO `master_blood_glucose_events` (`blood_glucose_event_id`, `seq_num`, `blood_glucose_event`, `unit`, `min_value`, `green_max`, `yello_max`, `max_value`, `description`) VALUES
(1, 1, 'Fasting Blood Glucose', 'mg/dL', 0, 100, 125, 400, NULL),
(2, 2, 'Post Prandial Blood Glucose', 'mg/dL', 0, 140, 200, 500, NULL),
(3, 3, 'Random Blood Glucose', 'mg/dL', 0, 160, 200, 500, NULL),
(4, 4, 'HbA1c', '%', 0, NULL, NULL, 20, NULL);

--
-- Dumping data for table `user_login`
--

INSERT INTO `user_login` (`login_id`, `email`, `password`, `country_code`, `mobile`, `user_type_id`, `verification_code`, `is_verified`, `is_active`, `dsra_session_id`, `create_datetime`, `update_datetime`, `delete_datetime`, `timezone`) VALUES
(1623, 'dushyant.kushwah@yopmail.com', 'Dushyant@2025', 91, 1289567321, 1, '8tQpte', 1, 1, '', '2026-01-07 19:25:49', '2026-01-07 19:28:07', NULL, 'Asia/Calcutta');
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
