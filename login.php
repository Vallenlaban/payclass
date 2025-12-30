<?php
session_start();

$errors = [
    'login' => $_SESSION['login_error'] ?? '',
    'register' => $_SESSION['register_error'] ?? ''
];
$active_form = $_SESSION['active_form'] ?? 'login';

session_unset();

function showerror($error)
{
    return !empty($error) ? "<p class='error-message'>$error</p>" : '';
}

function isActiveForm($formname, $active_form)
{
    return $formname === $active_form ? 'active' : '';
}
?>

<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Login PayClass</title>

    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
            font-family: Arial, sans-serif;
        }

        body {
            min-height: 100vh;
            background: linear-gradient(135deg, #8e2de2, #4a00e0);
            display: flex;
            justify-content: center;
            align-items: center;
            padding: 20px;
        }

        .container {
            width: 100%;
            max-width: 420px;
        }

        /* INFO AKUN */
        .info-box {
            background: rgba(255, 255, 255, 0.95);
            border-radius: 14px;
            padding: 16px 18px;
            margin-bottom: 18px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.15);
            font-size: 13px;
        }

        .info-box h4 {
            margin-bottom: 8px;
            color: #4a00e0;
            text-align: center;
        }

        .info-box b {
            color: #333;
        }

        .info-box .role {
            margin-top: 8px;
        }

        .form-box {
            display: none;
            background: #fff;
            padding: 32px 28px;
            border-radius: 16px;
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.25);
            animation: fade 0.4s ease;
        }

        .form-box.active {
            display: block;
        }

        @keyframes fade {
            from {
                opacity: 0;
                transform: translateY(10px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }

        h2 {
            text-align: center;
            margin-bottom: 20px;
            color: #333;
        }

        input,
        select {
            width: 100%;
            padding: 12px 14px;
            margin-bottom: 14px;
            border-radius: 8px;
            border: 1px solid #ccc;
            font-size: 14px;
        }

        input:focus,
        select:focus {
            outline: none;
            border-color: #8e2de2;
        }

        button {
            width: 100%;
            padding: 12px;
            background: linear-gradient(90deg, #b249ff, #b429ff);
            border: none;
            border-radius: 24px;
            color: #fff;
            font-size: 15px;
            font-weight: bold;
            cursor: pointer;
            transition: 0.3s;
        }

        button:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(178, 73, 255, 0.45);
        }

        p {
            text-align: center;
            font-size: 13px;
            margin-top: 14px;
        }

        p a {
            color: #8e2de2;
            font-weight: bold;
            text-decoration: none;
        }

        .error-message {
            background: #ffe6e6;
            color: #c62828;
            padding: 10px;
            border-radius: 6px;
            margin-bottom: 12px;
            font-size: 13px;
            text-align: center;
        }

        @media (max-width: 480px) {
            .form-box {
                padding: 24px 20px;
            }
        }
    </style>

    <script>
        function showForm(formId) {
            document.getElementById('login-form').classList.remove('active');
            document.getElementById('register-form').classList.remove('active');
            document.getElementById(formId).classList.add('active');
        }
    </script>
</head>

<body>

<div class="container">

    <!-- INFO AKUN DEMO -->
    <div class="info-box">
        <h4>Akun Demo</h4>

        <div class="role">
            <b>Bendahara (Admin)</b><br>
            Email: Bendahara1ka25@gmail.com<br>
            Password: Bendahara1ka25
        </div>

        <div class="role">
            <b>Mahasiswa</b><br>
            Gunakan akun yang telah didaftarkan
        </div>
    </div>

    <!-- LOGIN FORM -->
    <div class="form-box <?= isActiveForm('login', $active_form); ?>" id="login-form">
        <form action="login_register.php" method="post">
            <h2>Login PayClass</h2>
            <?= showerror($errors['login']) ?>
            <input type="email" name="email" placeholder="Email" required>
            <input type="password" name="password" placeholder="Password" required>
            <button type="submit" name="login">Login</button>
            <p>Belum memiliki akun?
                <a href="#" onclick="showForm('register-form'); return false;">Daftar</a>
            </p>
        </form>
    </div>

    <!-- REGISTER FORM -->
    <div class="form-box <?= isActiveForm('register', $active_form); ?>" id="register-form">
        <form action="login_register.php" method="post">
            <h2>Register PayClass</h2>
            <?= showerror($errors['register']) ?>
            <input type="text" name="name" placeholder="Nama Lengkap" required>
            <input type="email" name="email" placeholder="Email" required>
            <input type="tel" name="phone" placeholder="No. Telepon" required>
            <input type="password" name="password" placeholder="Password" required>
            <select name="class" required>
                <option value="" disabled selected>Pilih Kelas</option>
                <option value="1KA24">1KA24</option>
                <option value="1KA25">1KA25</option>
                <option value="1KA26">1KA26</option>
                <option value="1KA27">1KA27</option>
            </select>
            <button type="submit" name="register">Register</button>
            <p>Sudah punya akun?
                <a href="#" onclick="showForm('login-form'); return false;">Masuk</a>
            </p>
        </form>
    </div>

</div>

</body>
</html>
