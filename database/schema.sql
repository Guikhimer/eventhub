-- EventHub: esquema MySQL 8+ (InnoDB e utf8mb4)
CREATE DATABASE IF NOT EXISTS eventhub CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE eventhub;

CREATE TABLE IF NOT EXISTS usuarios (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  email VARCHAR(254) NOT NULL UNIQUE,
  senha_hash VARCHAR(255) NOT NULL,
  tipo ENUM('organizador', 'participante') NOT NULL,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS eventos (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(180) NOT NULL,
  descricao TEXT NOT NULL,
  data_evento DATETIME NOT NULL,
  local VARCHAR(180) NOT NULL,
  vagas_totais INT UNSIGNED NOT NULL,
  organizador_id BIGINT UNSIGNED NOT NULL,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_vagas_totais CHECK (vagas_totais > 0),
  CONSTRAINT fk_eventos_organizador FOREIGN KEY (organizador_id) REFERENCES usuarios(id) ON DELETE RESTRICT,
  INDEX eventos_organizador_id_idx (organizador_id),
  INDEX eventos_data_evento_idx (data_evento)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS inscricoes (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  evento_id BIGINT UNSIGNED NOT NULL,
  usuario_id BIGINT UNSIGNED NOT NULL,
  data_inscricao TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status ENUM('confirmada', 'cancelada') NOT NULL DEFAULT 'confirmada',
  CONSTRAINT inscricoes_evento_usuario_unico UNIQUE (evento_id, usuario_id),
  CONSTRAINT fk_inscricoes_evento FOREIGN KEY (evento_id) REFERENCES eventos(id) ON DELETE CASCADE,
  CONSTRAINT fk_inscricoes_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  INDEX inscricoes_evento_status_idx (evento_id, status)
) ENGINE=InnoDB;
