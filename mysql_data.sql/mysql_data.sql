-- MySQL dump 10.13  Distrib 5.5.62, for Linux (x86_64)
--
-- Host: localhost    Database: mini_chats
-- ------------------------------------------------------
-- Server version	5.5.62-log

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `messages`
--

DROP TABLE IF EXISTS `messages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `messages` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `sender_id` int(11) NOT NULL COMMENT '发送者ID',
  `receiver_id` int(11) NOT NULL COMMENT '接收者ID',
  `type` varchar(10) DEFAULT 'text' COMMENT '消息类型: text/image',
  `content` text COMMENT '文本内容或图片链接',
  `create_time` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '发送时间',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=116 DEFAULT CHARSET=utf8mb4;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `messages`
--

LOCK TABLES `messages` WRITE;
/*!40000 ALTER TABLE `messages` DISABLE KEYS */;
INSERT INTO `messages` VALUES (101,4,0,'text','77','2025-12-19 08:34:20'),(102,4,0,'text','测试','2025-12-19 08:34:23'),(104,4,0,'text','1','2025-12-19 08:36:05'),(105,4,0,'image','http://119.3.174.168:7777/uploads/1766133369677-1766133369524_b42fbc52356699293ca7619fa6945bb6_KDEIUKHO05562NCH_97.jpg','2025-12-19 08:36:09'),(106,4,0,'text','888','2025-12-19 08:36:16'),(107,4,0,'text','77','2025-12-19 08:36:18'),(108,4,0,'text','9999','2025-12-19 08:36:21'),(109,4,0,'text','77','2025-12-19 08:36:24'),(110,4,0,'text','行明明','2025-12-19 08:36:27'),(111,4,0,'text','你明明仔细嘻嘻嘻去找','2025-12-19 08:36:30'),(112,4,0,'text','77','2025-12-19 08:36:37'),(113,4,0,'text','77','2025-12-19 08:36:48'),(114,4,0,'text','哇哇哇','2025-12-19 10:30:40'),(115,4,0,'text','77','2025-12-19 10:30:47');
/*!40000 ALTER TABLE `messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL COMMENT '登录账号',
  `password` varchar(100) NOT NULL COMMENT '登录密码',
  `nickname` varchar(50) DEFAULT '新用户' COMMENT '昵称',
  `avatar` varchar(255) DEFAULT '' COMMENT '头像URL',
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'test1','123456','张三','https://api.dicebear.com/7.x/avataaars/svg?seed=test1'),(2,'test2','123456','李四','https://api.dicebear.com/7.x/avataaars/svg?seed=test2'),(3,'test3','123456','王五','https://api.dicebear.com/7.x/avataaars/svg?seed=test3'),(4,'admin','123456','77','https://api.dicebear.com/7.x/avataaars/svg?seed=admin'),(5,'hdhdhd','123456','hdhdhddfwfww','https://api.dicebear.com/7.x/avataaars/svg?seed=hdhdhd'),(6,'jsjsjdhd','qwe','qwe','https://api.dicebear.com/7.x/avataaars/svg?seed=jsjsjdhd'),(8,'qweqwe','123456','qwe','https://api.dicebear.com/7.x/avataaars/svg?seed=qweqwe'),(9,'admin2','123456','tt','https://api.dicebear.com/7.x/avataaars/svg?seed=admin2');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'mini_chats'
--

--
-- Dumping routines for database 'mini_chats'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-12-29  4:00:07
