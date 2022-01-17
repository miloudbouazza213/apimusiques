FROM php:8.0.2-fpm

RUN apt update \
    && apt install -y zlib1g-dev g++ git libicu-dev zip libzip-dev zip \
    && docker-php-ext-install intl opcache pdo pdo_mysql \
    && pecl install apcu \
    && docker-php-ext-enable apcu \
    && docker-php-ext-configure zip \
    && docker-php-ext-install zip \
    && apt-get update && apt-get install -y procps


#installer composer
RUN curl -sS https://getcomposer.org/installer | php -- --install-dir=/usr/local/bin --filename=composer
#installer symfony Cli
RUN curl -sS https://get.symfony.com/cli/installer | bash 
RUN mv /root/.symfony/bin/symfony /usr/local/bin/symfony

WORKDIR /var/www/
#copie du projet symfony avec ajout des droit gitpod pour regler les probleme de permission
COPY --chown=33333:33333 ./api-symfony /var/www/
#installer le projet 
CMD composer install ;  php-fpm
EXPOSE 9000